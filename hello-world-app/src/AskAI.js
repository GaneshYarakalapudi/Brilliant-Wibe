import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "./AIChatService";

const SUGGESTIONS = [
    "Explain Java classes in simple terms",
    "How does a SQL JOIN work?",
    "Give me tips for studying effectively",
];

function AskAI() {
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const formRef = useRef(null);
    const inputRef = useRef(null);
    const endOfMessagesRef = useRef(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const startNewChat = () => {
        setMessages([]);
        setQuestion("");
        setError("");
        inputRef.current?.focus();
    };

    const sendQuestion = async (event) => {
        event.preventDefault();
        const trimmedQuestion = question.trim();
        if (!trimmedQuestion || isLoading) {
            return;
        }

        const history = messages
            .filter((message) => message.role === "user" || message.role === "assistant")
            .slice(-40)
            .map(({ role, content }) => ({ role, content }));

        setMessages((currentMessages) => [
            ...currentMessages,
            { role: "user", content: trimmedQuestion },
        ]);
        setQuestion("");
        setError("");
        setIsLoading(true);

        try {
            const response = await sendChatMessage(trimmedQuestion, history);
            const answer = response.data?.answer;
            if (!answer) {
                throw new Error("The AI service returned an empty answer.");
            }
            setMessages((currentMessages) => [
                ...currentMessages,
                { role: "assistant", content: answer },
            ]);
        } catch (requestError) {
            setError(
                requestError.response?.data?.error
                || "Unable to reach the AI assistant. Check that Spring Boot and Ollama are running."
            );
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    return (
        <section className="panel chat-panel" aria-label="AI chat">
            <header className="chat-header">
                <div className="chat-assistant">
                    <span className="chat-assistant-icon" aria-hidden="true">AI</span>
                    <div>
                        <h2>Student AI Assistant</h2>
                        <p><span className="online-indicator" /> Powered by your local Ollama model</p>
                    </div>
                </div>
                <button className="button button-secondary button-small" type="button" onClick={startNewChat}>
                    New conversation
                </button>
            </header>

            <div className="chat-messages" aria-live="polite" aria-relevant="additions">
                {messages.length === 0 ? (
                    <div className="chat-welcome">
                        <span className="welcome-icon" aria-hidden="true">✦</span>
                        <h3>What would you like to learn?</h3>
                        <p>Ask about Java, SQL, programming, study skills, or any general topic.</p>
                        <div className="chat-suggestions">
                            {SUGGESTIONS.map((suggestion) => (
                                <button
                                    className="suggestion-button"
                                    key={suggestion}
                                    type="button"
                                    onClick={() => {
                                        setQuestion(suggestion);
                                        inputRef.current?.focus();
                                    }}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((message, index) => (
                        <article className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                            <span className="message-avatar" aria-hidden="true">
                                {message.role === "user" ? "You" : "AI"}
                            </span>
                            <div className="message-content">
                                <span className="message-author">
                                    {message.role === "user" ? "You" : "AI Assistant"}
                                </span>
                                <p>{message.content}</p>
                            </div>
                        </article>
                    ))
                )}
                {isLoading && (
                    <div className="chat-message assistant" role="status" aria-label="AI is generating a response">
                        <span className="message-avatar" aria-hidden="true">AI</span>
                        <div className="message-content">
                            <span className="message-author">AI Assistant</span>
                            <div className="typing-indicator" aria-hidden="true">
                                <span />
                                <span />
                                <span />
                            </div>
                        </div>
                    </div>
                )}
                {error && <p className="alert chat-error" role="alert">{error}</p>}
                <div ref={endOfMessagesRef} />
            </div>

            <form className="chat-composer" onSubmit={sendQuestion} ref={formRef}>
                <label className="visually-hidden" htmlFor="ai-chat-question">Your question</label>
                <textarea
                    id="ai-chat-question"
                    ref={inputRef}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            formRef.current?.requestSubmit();
                        }
                    }}
                    placeholder="Ask a question… (Enter to send, Shift+Enter for a new line)"
                    rows="2"
                    maxLength="2000"
                    disabled={isLoading}
                />
                <div className="composer-footer">
                    <span>{question.length}/2000</span>
                    <button className="button button-primary send-button" type="submit"
                        disabled={isLoading || !question.trim()}>
                        {isLoading ? "Thinking…" : "Send"}
                        <span aria-hidden="true">↗</span>
                    </button>
                </div>
            </form>
        </section>
    );
}

export default AskAI;
