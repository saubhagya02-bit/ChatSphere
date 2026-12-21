import Message from "../models/message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import { escapeRegex } from "../lib/utils.js";
import { isValidObjectId } from "mongoose";

const REPLY_PREVIEW_FIELDS = "text image senderId";
const ALLOWED_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

// Get all contacts
export const getAllContacts = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).select(
      "-password",
    );

    const blockedSet = new Set(
      (req.user.blockedUsers || []).map((id) => id.toString()),
    );

    const withBlockStatus = users.map((u) => ({
      ...u.toObject(),
      isBlocked: blockedSet.has(u._id.toString()),
    }));

    res.status(200).json(withBlockStatus);
  } catch (err) {
    console.error("getAllContacts:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get messages between two users
export const getMessagesByUserId = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id } = req.params;

    const msgs = await Message.find({
      $or: [
        { senderId: myId, receiverId: id },
        { senderId: id, receiverId: myId },
      ],
    })
      .populate("replyTo", REPLY_PREVIEW_FIELDS)
      .sort({ createdAt: 1 });

    res.status(200).json(msgs);
  } catch (err) {
    console.error("getMessagesByUserId:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { text, image, replyTo } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    if (!text && !image)
      return res.status(400).json({ message: "Text or image is required" });

    if (senderId.equals(receiverId))
      return res
        .status(400)
        .json({ message: "Cannot send message to yourself" });

    if (text && text.length > 200)
      return res
        .status(400)
        .json({ message: "Message exceeds 200 character limit" });

    const receiver = await User.findById(receiverId).select("blockedUsers");

    if (!receiver)
      return res.status(404).json({ message: "Receiver not found" });

    const iBlockedThem = (req.user.blockedUsers || []).some(
      (id) => id.toString() === receiverId,
    );

    if (iBlockedThem)
      return res.status(403).json({
        message: "You have blocked this user. Unblock them to send a message.",
      });

    const theyBlockedMe = (receiver.blockedUsers || []).some(
      (id) => id.toString() === senderId.toString(),
    );

    if (theyBlockedMe)
      return res
        .status(403)
        .json({ message: "You cannot send messages to this user" });

    // Validate reply target
    let replyToId = null;

    if (replyTo) {
      if (!isValidObjectId(replyTo))
        return res.status(400).json({ message: "Invalid reply target" });

      // Original message must belong to this conversation
      const original = await Message.findOne({
        _id: replyTo,
        $or: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      }).select("_id");

      if (!original)
        return res.status(400).json({ message: "Original message not found" });

      replyToId = original._id;
    }

    // Upload image
    let imageUrl;

    if (image) {
      if (!/^data:image\/(png|jpeg|gif|webp);base64,/.test(image))
        return res.status(400).json({ message: "Invalid image format" });

      const upload = await cloudinary.uploader.upload(image);
      imageUrl = upload.secure_url;
    }

    // Save message with reply reference
    const msg = await new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      replyTo: replyToId,
    }).save();

    await msg.populate("replyTo", REPLY_PREVIEW_FIELDS);

    // Emit real-time message
    const socketId = getReceiverSocketId(receiverId);

    if (socketId) io.to(socketId).emit("newMessage", msg);

    res.status(201).json(msg);
  } catch (err) {
    console.error("sendMessage:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// React to a message
export const reactToMessage = async (req, res) => {
  try {
    const myId = req.user._id.toString();
    const { messageId } = req.params;
    const { emoji } = req.body;

    if (!isValidObjectId(messageId))
      return res.status(400).json({ message: "Invalid message id" });

    if (emoji && !ALLOWED_REACTIONS.includes(emoji))
      return res.status(400).json({ message: "Unsupported reaction" });

    const msg = await Message.findById(messageId).select(
      "senderId receiverId reactions",
    );

    if (!msg) return res.status(404).json({ message: "Message not found" });

    const senderId = msg.senderId.toString();
    const receiverId = msg.receiverId.toString();

    if (myId !== senderId && myId !== receiverId)
      return res.status(403).json({ message: "Not allowed" });

    const existing = msg.reactions.find((r) => r.userId.toString() === myId);

    // Remove the user's previous reaction
    await Message.updateOne(
      { _id: messageId },
      { $pull: { reactions: { userId: req.user._id } } },
    );

    // Same emoji toggles off; a different emoji replaces it
    if (emoji && existing?.emoji !== emoji) {
      await Message.updateOne(
        { _id: messageId },
        {
          $push: {
            reactions: {
              userId: req.user._id,
              emoji,
            },
          },
        },
      );
    }

    const updated = await Message.findById(messageId)
      .select("reactions")
      .lean();

    const payload = {
      messageId,
      reactions: updated.reactions,
    };

    const otherId = myId === senderId ? receiverId : senderId;
    const socketId = getReceiverSocketId(otherId);

    if (socketId) {
      io.to(socketId).emit("message:reaction", payload);
    }

    res.status(200).json(payload);
  } catch (err) {
    console.error("reactToMessage:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get chat partners
export const getChatPartners = async (req, res) => {
  try {
    const myId = req.user._id;

    const convos = await Message.aggregate([
      { $match: { $or: [{ senderId: myId }, { receiverId: myId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ["$senderId", myId] }, "$receiverId", "$senderId"],
          },
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiverId", myId] },
                    { $in: [{ $type: "$seenAt" }, ["null", "missing"]] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    const partners = await User.find({ _id: { $in: convos.map((c) => c._id) } })
      .select("-password")
      .lean();
    const byId = Object.fromEntries(partners.map((p) => [p._id.toString(), p]));
    const blockedSet = new Set(
      (req.user.blockedUsers || []).map((id) => id.toString()),
    );

    const result = convos
      .filter((c) => byId[c._id.toString()])
      .map((c) => ({
        ...byId[c._id.toString()],
        isBlocked: blockedSet.has(c._id.toString()),
        lastMessage: c.lastMessage.image
          ? "📷 Photo"
          : c.lastMessage.text || "",
        lastMessageAt: c.lastMessage.createdAt,
        unreadCount: c.unreadCount,
      }));

    res.status(200).json(result);
  } catch (err) {
    console.error("getChatPartners:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Clear messages
export const clearMessages = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: otherId } = req.params;

    await Message.deleteMany({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId },
      ],
    });

    res.status(200).json({ message: "Chat cleared" });
  } catch (err) {
    console.error("clearMessages:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Block user
export const blockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: targetId } = req.params;

    if (myId.equals(targetId))
      return res.status(400).json({ message: "You cannot block yourself" });

    if (!(await User.exists({ _id: targetId })))
      return res.status(404).json({ message: "User not found" });

    await User.findByIdAndUpdate(myId, {
      $addToSet: { blockedUsers: targetId },
    });

    res.status(200).json({
      message: "User blocked",
      blockedUserId: targetId,
    });
  } catch (err) {
    console.error("blockUser:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Unblock user
export const unblockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: targetId } = req.params;

    await User.findByIdAndUpdate(myId, {
      $pull: { blockedUsers: targetId },
    });

    res.status(200).json({
      message: "User unblocked",
      unblockedUserId: targetId,
    });
  } catch (err) {
    console.error("unblockUser:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Message search configuration
const SEARCH_MIN_LENGTH = 2;
const SEARCH_MAX_LENGTH = 100;
const SEARCH_RESULT_LIMIT = 30;

// Search messages
export const searchMessages = async (req, res) => {
  try {
    const myId = req.user._id.toString();
    const q = String(req.query.q || "").trim();

    if (q.length < SEARCH_MIN_LENGTH)
      return res.status(400).json({
        message: `Search term must be at least ${SEARCH_MIN_LENGTH} characters`,
      });

    if (q.length > SEARCH_MAX_LENGTH)
      return res.status(400).json({
        message: "Search term is too long",
      });

    const msgs = await Message.find({
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }],
      text: new RegExp(escapeRegex(q), "i"),
    })
      .sort({ createdAt: -1 })
      .limit(SEARCH_RESULT_LIMIT)
      .lean();

    const peerIdOf = (m) =>
      m.senderId.toString() === myId
        ? m.receiverId.toString()
        : m.senderId.toString();

    const peerIds = [...new Set(msgs.map(peerIdOf))];

    const peers = await User.find({ _id: { $in: peerIds } })
      .select("fullName profilePic")
      .lean();

    const peerMap = Object.fromEntries(peers.map((p) => [p._id.toString(), p]));

    const results = msgs.map((m) => ({
      _id: m._id,
      text: m.text,
      createdAt: m.createdAt,
      isMine: m.senderId.toString() === myId,
      peer: peerMap[peerIdOf(m)] || {
        _id: peerIdOf(m),
        fullName: "Unknown",
        profilePic: "",
      },
    }));

    res.status(200).json(results);
  } catch (err) {
    console.error("searchMessages:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
