// Scripts use one standalone Redis and one namespace. Script arguments are not client commands.
const clock = `
local t = redis.call('TIME')
local now = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2]) / 1000)
`;

export const ADMIT =
  clock +
  `
local prefix, digest, id, ip = ARGV[1], ARGV[2], ARGV[3], ARGV[4]
local session = prefix .. ':session:' .. digest
local index = prefix .. ':index:connections'
local ips = prefix .. ':index:ip-' .. ip
local sessions = prefix .. ':index:sessions'
local lease, sessionMs = tonumber(ARGV[9]), tonumber(ARGV[10])
local expires = redis.call('HGET',session,'expires')
local owner = redis.call('HGET',session,'owner')
local resumed = ARGV[5] == '1'

if resumed and (not expires or tonumber(expires) <= now) then return {'UNAUTHENTICATED'} end
if not resumed and expires then return {'CONFLICT'} end
if owner and tonumber(redis.call('ZSCORE',index,owner) or '0') > now then return {'CONFLICT'} end
redis.call('ZREMRANGEBYSCORE',index,'-inf',now)
redis.call('ZREMRANGEBYSCORE',ips,'-inf',now)
if redis.call('ZCARD',index) >= tonumber(ARGV[6]) or redis.call('ZCARD',ips) >= tonumber(ARGV[7]) then
  return {'RATE_LIMITED'}
end
if not resumed then
  redis.call('ZREMRANGEBYSCORE',sessions,'-inf',now)
  if redis.call('ZCARD',sessions) >= tonumber(ARGV[6]) * 4 then return {'RATE_LIMITED'} end
  expires = tostring(now + sessionMs)
  redis.call('HSET',session,'id',ARGV[8],'expires',expires)
  redis.call('PEXPIREAT',session,expires)
  redis.call('ZADD',sessions,expires,digest)
  redis.call('PEXPIRE',sessions,sessionMs)
end
redis.call('HSET',session,'owner',id)
redis.call('ZADD',index,now + lease,id)
redis.call('PEXPIRE',index,lease * 2)
redis.call('ZADD',ips,now + lease,id)
redis.call('PEXPIRE',ips,lease * 2)
local connection = prefix .. ':connection:' .. id
redis.call('HSET',connection,'sessionId',redis.call('HGET',session,'id'),'socketId',ARGV[11],
  'instance',ARGV[12],'connectedAt',now,'lastActivityAt',now,'status','connected')
redis.call('PEXPIRE',connection,lease)
return {'OK',redis.call('HGET',session,'id'),expires,redis.call('HGET',session,'room') or '',tostring(now)}
`;

export const CONNECTION =
  clock +
  `
local prefix, digest, id, ip, action = ARGV[1], ARGV[2], ARGV[3], ARGV[4], ARGV[5]
local session = prefix .. ':session:' .. digest
local index = prefix .. ':index:connections'
local ips = prefix .. ':index:ip-' .. ip
local connection = prefix .. ':connection:' .. id
local owns = redis.call('HGET',session,'owner') == id
if action == 'release' then
  redis.call('ZREM',index,id)
  redis.call('ZREM',ips,id)
  redis.call('DEL',connection)
  if owns then redis.call('HDEL',session,'owner') end
  if ARGV[8] ~= '' then redis.call('ZREM',prefix .. ':room:' .. ARGV[8],id) end
  return 1
end
if not owns or tonumber(redis.call('ZSCORE',index,id) or '0') <= now then return 0 end
local lease = tonumber(ARGV[6])
local room = ARGV[8]
if room ~= '' then
  local members = prefix .. ':room:' .. room
  local rooms = prefix .. ':index:rooms'
  if tonumber(redis.call('ZSCORE',members,id) or '0') <= now then return 0 end
  redis.call('ZADD',members,now + lease,id)
  redis.call('PEXPIRE',members,ARGV[9])
  redis.call('PEXPIRE',members .. ':revision',ARGV[9])
  redis.call('ZADD',rooms,now + tonumber(ARGV[9]),room)
  redis.call('PEXPIRE',rooms,ARGV[9])
end
redis.call('ZADD',index,now + lease,id)
redis.call('PEXPIRE',index,lease * 2)
redis.call('ZADD',ips,now + lease,id)
redis.call('PEXPIRE',ips,lease * 2)
redis.call('HSET',connection,'lastActivityAt',ARGV[7],'room',room)
redis.call('PEXPIRE',connection,lease)
return 1
`;

export const ROOM =
  clock +
  `
local prefix, digest, id, action, room = ARGV[1], ARGV[2], ARGV[3], ARGV[4], ARGV[5]
local session = prefix .. ':session:' .. digest
local owners = prefix .. ':index:connections'
local rooms = prefix .. ':index:rooms'
local members = prefix .. ':room:' .. room
local lease = tonumber(redis.call('ZSCORE',owners,id) or '0')
if redis.call('HGET',session,'owner') ~= id or lease <= now then return {'UNAUTHENTICATED'} end
local previous = redis.call('HGET',session,'room')
if (action == 'create' or action == 'join') and previous and previous ~= room then return {'CONFLICT'} end
redis.call('ZREMRANGEBYSCORE',rooms,'-inf',now)
redis.call('ZREMRANGEBYSCORE',members,'-inf',now)

if action == 'create' then
  if redis.call('ZSCORE',rooms,room) then return {'CONFLICT'} end
  if redis.call('ZCARD',rooms) >= tonumber(ARGV[6]) then return {'RATE_LIMITED'} end
elseif not redis.call('ZSCORE',rooms,room) then
  if previous == room then redis.call('HDEL',session,'room') end
  return {'RESOURCE_NOT_FOUND'}
end

if action == 'create' or action == 'join' then
  if not redis.call('ZSCORE',members,id) and redis.call('ZCARD',members) >= tonumber(ARGV[7]) then
    if previous == room then redis.call('HDEL',session,'room') end
    return {'CONFLICT'}
  end
  redis.call('ZADD',members,lease,id)
  redis.call('HSET',session,'room',room)
  redis.call('ZADD',rooms,now + tonumber(ARGV[8]),room)
  redis.call('PEXPIRE',rooms,ARGV[8])
  redis.call('PEXPIRE',members,ARGV[8])
else
  if previous ~= room or not redis.call('ZSCORE',members,id) then return {'FORBIDDEN'} end
  if action == 'leave' then
    redis.call('ZREM',members,id)
    redis.call('HDEL',session,'room')
  end
end
local revision = redis.call('INCR',members .. ':revision')
redis.call('PEXPIRE',members .. ':revision',ARGV[8])
local result = {'OK',tostring(revision)}
for _,member in ipairs(redis.call('ZRANGE',members,0,-1)) do table.insert(result,member) end
return result
`;

export const ROOM_SNAPSHOT =
  clock +
  `
redis.call('ZREMRANGEBYSCORE',KEYS[1],'-inf',now)
local revision = redis.call('INCR',KEYS[1] .. ':revision')
redis.call('PEXPIRE',KEYS[1] .. ':revision',ARGV[1])
local result = {tostring(revision)}
for _,member in ipairs(redis.call('ZRANGE',KEYS[1],0,-1)) do table.insert(result,member) end
return result
`;

export const RATE = `
local n = redis.call('INCR',KEYS[1])
if n == 1 then redis.call('PEXPIRE',KEYS[1],ARGV[1]) end
if n > tonumber(ARGV[2]) then return 0 end
if #KEYS == 1 then return 1 end
if not redis.call('SET',KEYS[2],'1','PX',ARGV[3],'NX') then return -1 end
return 1
`;
