export default {
  async fetch(request, env, ctx) {
    return new Response(
      JSON.stringify({
        name: "Auralis API",
        status: "online",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  },
};