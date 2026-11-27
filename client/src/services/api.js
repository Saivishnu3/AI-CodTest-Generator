import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
});

export const generateProblem = async (question) => {
    const response = await API.post("/ai/generate", {
        question: question,
    });

    return response.data;
}

export const runCode = async(code, language, stdin = "") => {
    const response = await API.post("/submissions/run", {
        code,
        language,
        stdin
    });

    return response.data;
}

export const runAllTestCases = async (problemId, code, language) => {
    const response = await API.post("/submissions/run-all", {
        problemId,
        code,
        language
    });

    return response.data;
};

export const getSubmissionHistory = async () => {
    const response = await API.get("/submissions/history");
    return response.data;
}