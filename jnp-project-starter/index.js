const express = require('express');
require('dotenv').config();
const methodOerride = require('method-override');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const flash = require('express-flash');

const route = require('./source/server/router/index.route');
const database = require('./source/server/config/database');

database.connect();

const app = express();
const http = require('http');
const server = http.createServer(app);
const {Server} = require("socket.io");
const io = new Server(server, {maxHttpBufferSize: 5*1024*1024});
const port = process.env.PORT;

app.set("views", "./source/client/view");
app.set("view engine", "pug");

app.use(express.static("./source/client/public"));

// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// method-override
app.use(methodOerride('_method'));

// express-flash
app.use(cookieParser('dhafdaodoadhadoajafdfohfflna'));
app.use(session({ cookie: { maxAge: 60000 }}));
app.use(flash());

// Socket io
global._io = io;
require('./source/server/socket/auth.socket')();
require('./source/server/socket/call.socket')();
require('./source/server/socket/group-call.socket')();

route(app);

app.use(async(req, res) => {
  res.render("client/pages/error/404.pug", {
    pageTitle: "404"
  });
});

server.listen(port, () =>{
  console.log(`Example is listening on port ${port}`);
});
