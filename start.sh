#!/bin/sh
nginx -g 'daemon off;' &
su -c 'cd /app && NODE_ENV=production pnpm start' jub3