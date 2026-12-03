import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const SchoolBoardContext = createContext(null);

const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/admin/school-board`;

export default function SchoolBoardProvider({ children }) {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function fetchBoards() {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axios.get(apiUrl);
      setBoards(data.data);
    } catch (error) {
      setLoadError(error.response?.data?.message || "Could not load school boards.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBoards();
  }, []);

  async function createBoard(name) {
    await axios.post(apiUrl, { admin_school_board: name });
    await fetchBoards();
  }

  async function updateBoard(id, name) {
    await axios.put(`${apiUrl}/${id}`, { admin_school_board: name });
    await fetchBoards();
  }

  async function deleteBoard(id) {
    await axios.delete(`${apiUrl}/${id}`);
    await fetchBoards();
  }

  return (
    <SchoolBoardContext.Provider
      value={{ boards, loading, loadError, fetchBoards, createBoard, updateBoard, deleteBoard }}
    >
      {children}
    </SchoolBoardContext.Provider>
  );
}
