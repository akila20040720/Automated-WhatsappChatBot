module.exports = {
  apps: [
    {
      name: "orbit-bot",
      script: "./bot.js",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      restart_delay: 5000
    }
  ]
}