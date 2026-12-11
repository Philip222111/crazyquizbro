
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes,randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { readConfig } from "../apps/server/dist/config.js";
import { validPacket } from "../apps/server/dist/realtime/protocol.js";
import { API,REALTIME_EVENTS as E,REALTIME_STATUS } from "../packages/shared/dist/index.js";
import { fixtureUrl,namespace,proxy,startBackend,openClient,connectClient,action,request,notification,until } from "./realtime-fixture.mjs";

test("configuration rejects production test mode and unsafe settings; event shapes are strict",()=>{
  const good=fixtureUrl().toString();
  for (const filter of [
    {WEBSOCKET_TEST_MODE:"1"},{WEBSOCKET_TEST_MODE:"true"},{REDIS_URL:"http://fixture:secret@127.0.0.1"},
    {REDIS_URL:"redis://127.0.0.1/15"},{REDIS_KEY_PREFIX:"a:b"},{WEBSOCKET_ALLOWED_ORIGINS:"*"},
    {WEBSOCKET_MAX_PAYLOAD:"999999"},{WEBSOCKET_RATE_LIMIT:"0"},{WEBSOCKET_MAX_ROOM_MEMBERS:"51"},
  ]) assert.throws(()=>readConfig(filter));
  assert.throws(()=>readConfig({NODE_ENV:"production",DATABASE_URL:"postgresql://fixture@127.0.0.1/mindclash_test",CORS_ORIGINS:"https://test.invalid",REDIS_URL:good.replace("redis:","rediss:"),WEBSOCKET_TEST_MODE:"true"}),/disabled/);
  assert.throws(()=>validPacket(E.join,{protocolVersion:1,requestId:randomUUID(),data:{roomId:"invalid"}}),{code:"VALIDATION_FAILED"});
});

test("two real processes broadcast only to authorized rooms and restore sessions", {timeout:30000},async t=>{
  const prefix=namespace();
  const a=await startBackend(t,undefined,prefix,{WEBSOCKET_MAX_ROOM_MEMBERS:"2",WEBSOCKET_MAX_ROOMS:"2"});
  const b=await startBackend(t,undefined,prefix,{WEBSOCKET_MAX_ROOM_MEMBERS:"2",WEBSOCKET_MAX_ROOMS:"2"});
  const one=await openClient(t,a.base);
  const two=await openClient(t,b.base);
  const other=await openClient(t,b.base);
  assert.notEqual(one.ready.data.connectionId,two.ready.data.connectionId);
  if (process.env.TEST_DATABASE_URL) assert.equal((await fetch(a.base+API.ready)).status,200);
  assert.equal((await fetch(a.base+API.live)).status,200);
  const status=await action(one.socket,E.status,{});
  assert.equal(status.data.status,"connected");
  const before=performance.now();
  const pong=await action(one.socket,E.ping,{});
  assert.equal(pong.event,E.pong);
  assert.ok(performance.now()-before>0);
  const root=await action(one.socket,E.join,{});
  const roomId=root.data.roomId;
  assert.equal(root.data.memberCount,1);
  const otherRoom=(await action(other.socket,E.join,{})).data.roomId;
  assert.notEqual(otherRoom,roomId);
  const joined=notification(one.socket,E.state,e=>e.data.memberCount===2);
  assert.equal((await action(two.socket,E.join,{roomId})).data.memberCount,2);
  assert.equal((await joined.value).data.roomId,roomId);
  const stranger=await openClient(t,a.base);
  assert.equal((await request(stranger.socket,E.join,{roomId})).event.data.code,"CONFLICT");
  assert.equal((await request(stranger.socket,E.join,{})).event.data.code,"RATE_LIMITED");
  assert.equal((await request(other.socket,E.message,{roomId,text:"foreign"})).event.data.code,"FORBIDDEN");

  let stray=0;
  other.socket.on(E.message,()=>stray++);
  const incoming=notification(two.socket,E.message,m=>m.data.text==="test-body-private-marker");
  const sent=await action(one.socket,E.message,{roomId,text:"test-body-private-marker"});
  assert.equal((await incoming.value).eventId,sent.eventId);
  const returnPath=notification(one.socket,E.message,m=>m.data.text==="reverse");
  await action(two.socket,E.message,{roomId,text:"reverse"});
  await returnPath.value;
  await delay(150);
  assert.equal(stray,0);

  const firstId=randomUUID();
  assert.equal((await request(one.socket,E.ping,{},firstId)).ok,true);
  assert.equal((await request(one.socket,E.ping,{},firstId)).event.data.code,"CONFLICT");
  assert.equal((await request(one.socket,"admin:override",{})).event.data.code,"BAD_REQUEST");
  assert.equal((await request(one.socket,E.join,{role:"ADMIN"})).event.data.code,"VALIDATION_FAILED");
  assert.equal((await request(one.socket,E.ping,{},randomUUID(),2)).event.data.code,"VALIDATION_FAILED");
  assert.equal((await request(one.socket,E.message,{roomId,text:"\u0000"})).event.data.code,"VALIDATION_FAILED");

  const duplicate=await openClient(t,b.base,{auth:{protocolVersion:1,proof:one.ready.data.proof},expectError:true});
  assert.equal(duplicate.ready.data.data.code,"CONFLICT");
  const wrong=await openClient(t,b.base,{auth:{protocolVersion:1,proof:randomBytes(32).toString("base64url")},expectError:true});
  assert.equal(wrong.ready.data.data.code,"UNAUTHENTICATED");
  const impersonation=await openClient(t,a.base,{auth:{protocolVersion:1,userId:one.ready.data.sessionId,role:"ADMIN"},expectError:true});
  assert.equal(impersonation.ready.data.data.code,"VALIDATION_FAILED");
  await openClient(t,a.base,{origin:"https://not-allowed.invalid",expectError:true});

  const left=notification(two.socket,E.state,e=>e.data.memberCount===1);
  one.socket.disconnect();
  await left.value;
  await until(async()=>{
    const body=await (await fetch(a.base+REALTIME_STATUS)).json();
    return body.data.metrics.disconnects>=1 && body.data.metrics.connections===1;
  });
  one.socket.auth={protocolVersion:1,proof:one.ready.data.proof};
  const restored=notification(one.socket,E.joined);
  const again=await connectClient(one.socket);
  assert.equal(again.ready.data.sessionId,one.ready.data.sessionId);
  assert.equal(again.ready.data.resumed,true);
  assert.notEqual(again.ready.data.connectionId,one.ready.data.connectionId);
  assert.equal((await restored.value).data.roomId,roomId);
  assert.equal((await action(two.socket,E.leave,{roomId})).event,E.left);
  assert.equal((await request(two.socket,E.state,{})).event.data.code,"FORBIDDEN");
  assert.ok(!(a.output()+b.output()).includes(one.ready.data.proof));
  assert.ok(!(a.output()+b.output()).includes("test-body-private-marker"));
});

test("reserved lab routes are disabled in production; payload and cross-connection limits are enforced", {timeout:25000},async t=>{
  const app=await startBackend(t,undefined,undefined,{
    WEBSOCKET_MAX_PAYLOAD:"1024",WEBSOCKET_RATE_LIMIT:"3",WEBSOCKET_MAX_PER_IP:"1",WEBSOCKET_HANDSHAKE_LIMIT:"5",
  });
  const peer=await openClient(t,app.base);
  const denied=await openClient(t,app.base,{expectError:true});
  assert.equal(denied.ready.data.data.code,"RATE_LIMITED");
  assert.equal((await request(peer.socket,E.ping,{})).ok,true);
  assert.equal((await request(peer.socket,E.ping,{})).ok,true);
  assert.equal((await request(peer.socket,"extra:event",{})).event.data.code,"BAD_REQUEST");
  assert.equal((await request(peer.socket,E.ping,{})).event.data.code,"RATE_LIMITED");
  const dropped=notification(peer.socket,"disconnect");
  peer.socket.emit(E.message,{protocolVersion:1,requestId:randomUUID(),data:{roomId:randomUUID(),text:"x".repeat(2048)}});
  await dropped.value;
  const badSpawns=await Promise.all(Array.from({length:5},()=>openClient(t,app.base,{
    auth:{protocolVersion:1,role:"ADMIN"},expectError:true,
  })));
  assert.ok(badSpawns.some(r=>!r.ready.data));
  const production=await startBackend(t,undefined,undefined,{
    NODE_ENV:"production",WEBSOCKET_TEST_MODE:"false",REDIS_URL:"",
    CORS_ORIGINS:"https://test.invalid", WEBSOCKET_ALLOWED_ORIGINS:"https://test.invalid",
    AUTH_WEB_ORIGIN:"https://test.invalid", AUTH_SMTP_URL:"",
    DATABASE_URL:"postgresql://fixture@127.0.0.1:1/mindclash_test",
  });
  assert.equal((await fetch(production.base+REALTIME_STATUS)).status,404);
  await openClient(t,production.base,{expectError:true});
});

test("loss of the Redis path leaves liveness up, drops unsafe sockets and recovers cross-node broadcasts", {timeout:45000},async t=>{
  const url=fixtureUrl();
  const link=await proxy(t,Number(url.port));
  url.port=String(link.port);
  const prefix=namespace();
  const a=await startBackend(t,url.toString(),prefix,{LOG_LEVEL:"INFO"});
  const b=await startBackend(t,url.toString(),prefix,{LOG_LEVEL:"INFO"});
  const one=await openClient(t,a.base);
  const two=await openClient(t,b.base);
  const roomId=(await action(one.socket,E.join,{})).data.roomId;
  await action(two.socket,E.join,{roomId});
  const disconnected=[notification(one.socket,"disconnect"),notification(two.socket,"disconnect")];
  link.pause();
  await Promise.all(disconnected.map(item=>item.value));
  assert.equal((await fetch(a.base+API.live)).status,200);
  assert.equal((await fetch(a.base+API.ready)).status,503);
  await delay(350);
  link.resume();
  await until(async()=> (await (await fetch(b.base+REALTIME_STATUS)).json()).data.gateway==="available").catch(async (error) => {
    const response = await fetch(b.base + REALTIME_STATUS).catch(() => null);
    const state = response ? JSON.stringify((await response.json()).data) : "backend unreachable";
    throw new Error("Gateway failed to recover: " + state + "\n" + b.output(), { cause: error });
  });
  if (process.env.TEST_DATABASE_URL) assert.equal((await fetch(b.base+API.ready)).status,200);
  // Transport failure prevented immediate Redis cleanup. Wait out the old owners' leases.
  await until(async()=>{
    const read=await (await fetch(a.base+REALTIME_STATUS)).json();
    return read.data.metrics.connections===0;
  });
  // One deferred retry loop per original socket, with bounded time and no replay.
  const reconnect=async (client)=>{
    client.socket.auth={protocolVersion:1,proof:client.ready.data.proof};
    const room=notification(client.socket,E.joined,()=>true,24000);
    const session=await until(async()=>{
      try{return await connectClient(client.socket);} catch {client.socket.disconnect();return false;}
    },22000,550);
    assert.equal(session.ready.data.resumed,true);
    assert.equal((await room.value).data.roomId,roomId);
  };
  await Promise.all([reconnect(one),reconnect(two)]);
  const broadcast=notification(two.socket,E.message);
  await action(one.socket,E.message,{roomId,text:"recovered"});
  assert.equal((await broadcast.value).data.text,"recovered");
  await a.close();
  await b.close();
});
