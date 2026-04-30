import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

function App() {
  // ================= STATE =================
  const [roomName, setRoomName] = useState("");
  const [focused, setFocused] = useState(false);
  const [popup, setPopup] = useState(true);
  const [userName, setUserName] = useState("");

  const [inputValue, setInputValue] = useState("");
  const [allMessage, setAllMessage] = useState([]);

  const socketRef = useRef(null);

  // ================= SOCKET CONNECT =================
  useEffect(() => {
    socketRef.current = io("http://localhost:3000");

    socketRef.current.on("connect", () => {
      console.log("✅ Connected:", userName);
    });

    // IMPORTANT:
    // Your backend emits "room-message"
    socketRef.current.on("room-message", (msg) => {
      console.log("📩 Received:", msg);

      setAllMessage((prev) => [...prev, msg]);
    });

    socketRef.current.on("user-joined", (msg) => {
      setAllMessage((prev) => [...prev, msg]);
    });

    socketRef.current.on("disconnect", () => {
      console.log("❌ Disconnected");
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // ================= JOIN ROOM =================
  function joinRoom() {
    if (socketRef.current && roomName.trim() && userName.trim()) {
      socketRef.current.emit("join-room", {
        roomName,
        userName,
      });

      console.log("✅ Joined Room:", roomName);
    }
  }
  function joinRoomPop() {
    if (roomName.trim()) {
      joinRoom();
      setPopup(false);
    }
  }
  function enterUserNamePro() {
    if (userName.trim()) {
      joinRoom();
      setPopup(false);
    }
  }

  // ================= SEND MESSAGE =================
  function submitData() {
    if (socketRef.current && inputValue.trim()) {
      socketRef.current.emit("room-message", {
        room: roomName,
        message: inputValue,
        userName: userName,
      });
      setInputValue("");
    }
  }

  return (
    <div className="main">
      {/* ================= POPUP ================= */}
      {popup && (
        <div className="popup-backdrop">
          <div className="popup-card">
            <div className="popup-icon">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>

            <h2 className="popup-title">Join a group</h2>
            <p className="popup-subtitle">
              Enter the your name and group name to connect with others
            </p>

            <label className="input-label">Your name</label>

            <input
              className={`popup-input${focused ? " focused" : ""}`}
              type="text"
              placeholder="e.g. John doe"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => e.key === "Enter" && enterUserNamePro()}
            />

            <label className="input-label">Group name</label>

            <input
              className={`popup-input${focused ? " focused" : ""}`}
              type="text"
              placeholder="e.g. design-team"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => e.key === "Enter" && joinRoomPop()}
            />

            <button
              className={`popup-btn${roomName.trim() ? " active" : ""}`}
              onClick={() => {
                if (roomName.trim() && userName.trim()) {
                  joinRoom();
                }
              }}
              disabled={!roomName.trim()}
            >
              Join group
            </button>

            <p className="popup-footer">
              Don&apos;t have a group?{" "}
              <span className="popup-footer-link">Create one</span>
            </p>
          </div>
        </div>
      )}

      {/* ================= CHAT UI ================= */}
      {!popup && (
        <div className="container">
          <div className="main_chat_wrapper">
            <div className="chatbox_wrapper">
              {/* Header */}
              <div className="chatBox_heding">
                <div className="chatBox_heding_name">{roomName}</div>

                <div className="chatBox_heding_icon">
                  <button>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="1.5em"
                      viewBox="0 0 16 16"
                    >
                      <path
                        fill="currentColor"
                        d="M7 4c0-.14 0-.209.008-.267a.85.85 0 0 1 .725-.725C7.79 3 7.86 3 8 3s.209 0 .267.008a.85.85 0 0 1 .725.725C9 3.79 9 3.86 9 4s0 .209-.008.267a.85.85 0 0 1-.725.725C8.21 5 8.14 5 8 5s-.209 0-.267-.008a.85.85 0 0 1-.725-.725C7 4.21 7 4.14 7 4m0 4c0-.14 0-.209.008-.267a.85.85 0 0 1 .725-.725C7.79 7 7.86 7 8 7s.209 0 .267.008a.85.85 0 0 1 .725.725C9 7.79 9 7.86 9 8s0 .209-.008.267a.85.85 0 0 1-.725.725C8.21 9 8.14 9 8 9s-.209 0-.267-.008a.85.85 0 0 1-.725-.725C7 8.21 7 8.14 7 8m0 4c0-.139 0-.209.008-.267a.85.85 0 0 1 .724-.724c.059-.008.128-.008.267-.008s.21 0 .267.008a.85.85 0 0 1 .724.724c.008.058.008.128.008.267s0 .209-.008.267a.85.85 0 0 1-.724.724c-.058.008-.128.008-.267.008s-.209 0-.267-.008a.85.85 0 0 1-.724-.724C7 12.209 7 12.139 7 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Chat Area */}
              <div className="chat">
                <div className="chat_area">
                  {allMessage.length > 0 ? (
                    allMessage.map((item, index) => (
                      <div
                        key={index}
                        className={
                          item.type === "system"
                            ? "system_message"
                            : item.userName === userName
                              ? "my_message"
                              : "other_message"
                        }
                      >
                        {item.type === "system" ? (
                          item.text
                        ) : (
                          <>
                            <div className="username_in_msg">
                              {item.userName}
                            </div>
                            {item.text}
                            <div className="msg_time">
                              {new Date().toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>No messages yet...</p>
                  )}
                </div>
              </div>

              {/* Input */}
              <div className="chat_input">
                <input
                  type="text"
                  placeholder="Enter your message"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitData()}
                />

                <button onClick={submitData}>Submit</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
