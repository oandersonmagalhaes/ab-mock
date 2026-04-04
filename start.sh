#!/bin/sh
set -e
nginx -g 'daemon off;' &
cd /app && NODE_ENV=production pnpm start
