import {
    Code2,
    BrainCircuit,
    FlaskConical,
    CheckCircle2,
    ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import ProblemInput from "../components/ProblemInput";

function Home() {
    return (
        <main className="page-container">
            <section className="hero-section">
                <div className="hero-badge">
                    <BrainCircuit size={16} />
                    AI-Powered Coding Assessment
                </div>

                <h1>
                    Generate Coding Problems
                    <br />
                    <span className="gradient-text">
                        And Test Cases Automatically
                    </span>
                </h1>

                <p className="hero-description">
                    Turn your coding ideas into structured programming
                    challenges. Generate test cases and evaluate solutions
                    with the power of AI.
                </p>

                <div className="hero-actions">
                    <a href="#problem-input" className="primary-btn">
                        Get Started <ArrowRight size={18} />
                    </a>

                    <Link to="/dashboard" className="secondary-btn">
                        View Dashboard
                    </Link>
                </div>
            </section>

            <section className="features-grid">

                <div className="feature-card">
                    <div className="feature-icon purple">
                        <Code2 />
                    </div>
                    <h3>Smart problem Generation</h3>
                    <p>
                        Convert simple descriptions into structured
                        programming questions.
                    </p>
                </div>

                <div className="feature-card">
                    <div className="feature-icon blue">
                        <FlaskConical />
                    </div>
                    <h3>Automatic Test Cases</h3>
                    <p>
                        Generate normal, edge and boundary test cases
                        for coding problems.
                    </p>
                </div>

                <div className="feature-card">
                    <div className="feature-icon green">
                        <CheckCircle2 />
                    </div>
                    <h3>Code Evaluation</h3>
                    <p>
                        Run submitted solutions against test Cases
                        and inspect their results.
                    </p>
                </div>
            </section>

            <section id="problem-input" className="input-section">
                <ProblemInput />
            </section>
        </main>
    );
}

export default Home;