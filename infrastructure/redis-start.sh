
#!/bin/sh
set -eu
case "${MINDCLASH_REDIS_PASSWORD:-}" in
  *[!A-Za-z0-9_-]*|'') echo "Set a Redis password using A-Z, a-z, 0-9, _ or -" >&2; exit 1 ;;
esac
if [ "${#MINDCLASH_REDIS_PASSWORD}" -lt 16 ]; then
  echo "Redis password must have at least 16 characters" >&2
  exit 1
fi
umask 077
cat > /data/runtime.conf <<EOF
bind 0.0.0.0
protected-mode yes
requirepass $MINDCLASH_REDIS_PASSWORD
save ""
appendonly no
maxmemory 64mb
maxmemory-policy noeviction
EOF
exec redis-server /data/runtime.conf
