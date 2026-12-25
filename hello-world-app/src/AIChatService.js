import axios from "axios";

const API_URL = "http://localhost:9060/ai/chat";

export const sendChatMessage = (question, history) => {
    return axios.post(API_URL, { question, history });
};
