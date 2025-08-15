module.exports = {
  apps: [
    {
      name: 'viberoom-web',
      script: 'bun',
      args: 'start',
      cwd: './build',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    },
    {
      name: 'viberoom-ws',
      script: 'bun',
      args: 'run server.ws.ts',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        WS_PORT: 5051
      }
    }
  ]
};
