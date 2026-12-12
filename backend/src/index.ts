import fastify from "fastify";

const app = fastify({logger: true});

app.listen({host: "0.0.0.0", port: 9002}, ()=>{
    console.log("synapse is running on PORT: ", 9002);
});

