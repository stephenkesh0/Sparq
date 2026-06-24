// src/SparqApp.jsx
// The root app — just a router that imports and renders each screen

import React, { useState } from 'react';
import { GlobalStyles, Sidebar } from './components/Shared';
import Landing   from './components/Landing';
import Auth      from './components/Auth';
import Dashboard from './components/Dashboard';
import Chat      from './components/Chat';
import Games     from './components/Games';
import Rewards   from './components/Rewards';
import Profile   from './components/Profile';
import Notifications from './components/Notifications';
import PhotoUpload   from './components/PhotoUpload';
import MatchSuggestions from './components/MatchSuggestions';
import VideoCall        from './components/VideoCall';
import { MATCHES_DATA } from './data/appData';

export default function SparqApp() {
  const [screen,     setScreen]     = useState("landing");
  const [user,       setUser]       = useState(null);
  const [points,     setPoints]     = useState(340);
  const [activeChat, setActiveChat] = useState(MATCHES_DATA[0]);
  const [gameMatch,  setGameMatch]  = useState(null);
  const [notifCount, setNotifCount] = useState(3); // unread notification count
  const [callCallee, setCallCallee] = useState(null);

  // Total unread count for sidebar badge
  const totalUnread = MATCHES_DATA.reduce((a, c) => a + c.unread, 0);

  // Whether the sidebar should be visible
  const isApp = screen !== "landing" && screen !== "auth";

  // Handles navigation — logs out if going back to landing while logged in
  const navigate = s => {
    if (s === "landing" && user) {
      setUser(null);
      setPoints(0);
    }
    // Clear notif badge when opening notifications
   if (s === "notifications") setNotifCount(0); 
    setScreen(s);
  };

  // Called by Auth when login or signup succeeds
  const onLogin = u => {
    setUser(u);
    if (u.points) setPoints(u.points);
    setScreen("dashboard");
  };

  // addPoints is passed down so any screen can award points
  const addPoints = n => setPoints(p => p + n);

  const startCall = match => {
    setCallCallee(match);
    setScreen("videocall");
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0b0b10", color:"#f0ede8" }}>
      <GlobalStyles />

      {/* Sidebar only shows when logged in */}
      {isApp && (
        <Sidebar
          active={screen}
          setScreen={navigate}
          points={points}
          unread={totalUnread}
          notifCount={notifCount}
          onAvatarClick={() => setScreen("profile")}
        />
      )}

      {/* Screens */}
      {screen === "landing"   && <Landing   setScreen={setScreen} />}
      {screen === "auth"      && <Auth      setScreen={setScreen} onLogin={onLogin} />}
      {screen === "dashboard" && <Dashboard setScreen={setScreen} setActiveChat={setActiveChat} points={points} setPoints={addPoints} />}
      {screen === "chat"      && <Chat      setScreen={setScreen} activeChat={activeChat} setActiveChat={setActiveChat} setGameMatch={setGameMatch} onStartCall={startCall}  />}
      {screen === "games"     && <Games     setScreen={setScreen} points={points} setPoints={addPoints} gameMatch={gameMatch} />}
      {screen === "rewards"   && <Rewards   points={points} setPoints={addPoints} />}
      {screen === "profile"   && <Profile   setScreen={setScreen} user={user} points={points} setUser={setUser} />}
      {screen === "notifications" && <Notifications setScreen={setScreen} setActiveChat={setActiveChat} />}
      {screen === "photos"        && <PhotoUpload   setScreen={setScreen} onSave={(photos, primary) => setUser(u => ({ ...u, photos, primaryPhoto: photos[primary] }))} />}
      {screen === "suggestions"  && <MatchSuggestions setScreen={setScreen} setActiveChat={setActiveChat} setPoints={addPoints} />}
      {screen === "videocall"     && <VideoCall        setScreen={setScreen} callee={callCallee} onCallEnd={() => setScreen("chat")} />}
    </div>
  );
}
