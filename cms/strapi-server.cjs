const handle = require('./service.cjs');
module.exports = {
  routes: {
    admin: {
      type: 'admin',
      routes: [{
        method:'POST',path:'/image',handler:'pixel.image',
        config:{policies:['admin::isAuthenticatedAdmin']}
      }]
    }
  },
  controllers: {
    pixel: {
      async image(ctx) {
        if (!ctx.state.user?.id) return ctx.unauthorized();
        ctx.set('Cache-Control','no-store');
        ctx.body=await handle(ctx.request.body);
      }
    }
  }
};
