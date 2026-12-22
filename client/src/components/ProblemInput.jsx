import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";

function ProblemInput() {
    const [problem, setProblem] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleGenerate = () => {
        if(!problem.trim()) {
            alert("Please enter a coding question!");
            return;
        }

        setError("");
        setLoading(true);
        console.log("Question being sent:", problem.trim());
        navigate("/workspace", {
            state: {
                 problem: problem.trim() }
        });
    };

    return (
        <div className="problem-input-card">
            <div className="input-heading">
                <Sparkles size={22} />
                <h2>Describe your Coding Problem</h2>
            </div>

            <p>
                Enter your coding question and let AI structure
                the problem and prepare test cases.
            </p>

            <textarea
            value={problem}
            onChange={(e) => {
                setProblem(e.target.value);
                setError("");
            }}
             placeholder="Example: Write a program to find the largest element in an array..."
             rows={6}
             />

             {error && (
                <p className="error-message">{error}</p>
             )}

             <button className="primary-btn generate-btn" 
             onClick={handleGenerate}
             disabled={loading}
             >
                {loading ? "Generating..." : "Generate Workspace"}
                <ArrowRight size={18} />
             </button>
        </div>
    );
}

export default ProblemInput;