const Chat = require('../model/chat.model');
const RoomChat = require('../model/room-chat.model');
const uploadImage = require('../helper/uploadImage');
const sizeAlert = require('../helper/size-alert');
const roomChatHepler = require('../helper/room-chat');
const uploadFile = require('../helper/uploadFile');

module.exports = async(req, res) =>{
  const myUser = res.locals.myUser;
  const roomChatId = req.params.roomChatId;
  _io.once('connection', (socket) => {
    socket.join(roomChatId);
    socket.on("CLIENT_SEND_MESSAGE", async (data) => {
      console.log(data);
      const images = data.images;
      let urlImages = [];
      for(const image of images){
        const url = await uploadImage(image);
        urlImages.push(url);
      }
      const files = data.fileArray;
      let urlFiles = [];
      for(const file of files){
        const {name, url} = await uploadFile(file.data, file.name);
        urlFiles.push({fileName: name, fileUrl: url});
      }
      if(!data.content && images.length <= 0 && files.length <= 0){
        return;
      }
      const objectChat = new Chat({
        user_id: myUser.id,
        content: data.content,
        images: urlImages,
        files: urlFiles,
        room_chat_id: roomChatId
      });
      await objectChat.save();
      let latestMessage = {};
      if(data.content){
        latestMessage.content = data.content;
      }
      if(!data.content && images.length > 0){
        latestMessage.content = `Đã gửi ${images.length} ảnh mới`;
      }
      if(!data.content && files.length > 0){
        latestMessage.content = `Đã gửi ${files.length} file mới`;
      }

      latestMessage.user_id = data.myUserId;
      latestMessage.user_name = data.myUserName;

      await RoomChat.updateOne({
        _id: roomChatId,
      }, {latestMessage: latestMessage});
      _io.to(roomChatId).emit("SERVER_RETURN_MESSAGE", {
        content: data.content,
        userId: myUser.id,
        fullName: myUser.fullName,
        avatar: myUser.avatar,
        images:  urlImages,
        files: urlFiles
      });

      // SERVER trả về danh sách phòng chat mới khi có thay đổi
      _io.emit("SERVER_RETURN_SORT_ROOM_CHAT", {roomChatId});
    });
    
    
    // sizeAlert.lengthOfInviationWithEmit(myUser.id, socket);
  });
}