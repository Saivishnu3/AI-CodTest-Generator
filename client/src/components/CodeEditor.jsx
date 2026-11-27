import Editor from "@monaco-editor/react";

function CodeEditor({ code, setCode, language }) {

    const languageMap = {
        javascript: "javascript",
        python: "python",
        java: "java",
        cpp: "cpp"
    };

    return (
        <div className="editor-container">
            <div className="editor-header">
                <span>Solution Code</span>
                <span className="language-label">
                    {language.toUpperCase()}
                </span>
            </div>

            <Editor 
                height="420px"
                language={languageMap[language] || "javascript"}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value ?? "")}
                options={{
                    minimap: { enabled: false},
                    fontSize: 14,
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: { top: 15},
                    wordWrap: "on"
                }}
                />
        </div>
    );
}

export default CodeEditor;