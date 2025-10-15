import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import NotificationButton from "./components/NotificationButton";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <h1>Test Notification</h1>
      <NotificationButton />
    </>
  );
}

export default App;
