#!/bin/bash

if ! pgrep -f "bot.js" > /dev/null
then
    pm2 restart orbit-bot
fi
