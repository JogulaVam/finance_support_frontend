import React, { useState } from 'react';
import './App.css';

const API_BASE_URL = 'http://127.0.0.1:5000';

function App() {
    const [formData, setFormData] = useState({
        Income: 50000, Age: 35, Dependents: 1,
        Occupation: 'Professional', City_Tier: 'Tier_2',
        Loan_Repayment: 5000, Desired_Savings: 8000,
        Disposable_Income: 20000, Rent: 12000, Insurance: 1500
    });

    const [results, setResults] = useState({
        recommendations: null,
        healthScore: null,
        budget: null
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        const isNumericField = !['Occupation', 'City_Tier'].includes(name);
        setFormData(prev => ({ ...prev, [name]: isNumericField ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setResults({ recommendations: null, healthScore: null, budget: null });

        try {
            const fetchOptions = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            };

            const [rec_res, score_res, budget_res] = await Promise.all([
                fetch(`${API_BASE_URL}/recommend`, fetchOptions),
                fetch(`${API_BASE_URL}/score`, fetchOptions),
                fetch(`${API_BASE_URL}/predict_budget`, fetchOptions)
            ]);

            if (!rec_res.ok || !score_res.ok || !budget_res.ok) {
                throw new Error('One or more API requests failed.');
            }
            
            const rec_data = await rec_res.json();
            const score_data = await score_res.json();
            const budget_data = await budget_res.json();

            setResults({
                recommendations: rec_data,
                healthScore: score_data,
                budget: budget_data
            });

        } catch (error) {
            console.error("Error fetching data:", error);
            setError("Failed to get analysis. Please ensure the backend server is running and reachable.");
        } finally {
            setIsLoading(false);
        }
    };

    const hasResults = results.healthScore || results.recommendations || results.budget;

    return (
        <div className="container">
            <h1>Personal Finance Dashboard</h1>
            <p className="subtitle">Enter your financial details to get a complete analysis.</p>

            <form onSubmit={handleSubmit} className="form-grid">
                {Object.keys(formData).map(key => (
                    <div className="form-group" key={key}>
                        <label>{key.replace(/_/g, ' ')}</label>
                        {['Occupation', 'City_Tier'].includes(key) ? (
                            <select name={key} value={formData[key]} onChange={handleInputChange}>
                                {key === 'Occupation' ? <>
                                    <option>Professional</option><option>Self_Employed</option><option>Student</option><option>Retired</option>
                                </> : <>
                                    <option>Tier_1</option><option>Tier_2</option><option>Tier_3</option>
                                </>}
                            </select>
                        ) : (
                            <input type="number" name={key} value={formData[key]} onChange={handleInputChange} step="100" />
                        )}
                    </div>
                ))}
                <button type="submit" className="submit-btn" disabled={isLoading}>
                    {isLoading ? 'Analyzing...' : 'Get Full Financial Analysis'}
                </button>
            </form>

            {isLoading && <div className="loading">Generating your financial report...</div>}
            {error && <div className="loading" style={{color: 'red'}}>{error}</div>}

            {hasResults && !isLoading && (
                <div className="results-section">
                    <div className="results-grid">
                        <div className="result-card">
                            <h3>Financial Health Score</h3>
                            <p className="score-display">{results.healthScore?.score || 'N/A'}</p>
                        </div>

                        <div className="result-card">
                            <h3>Savings Recommendations</h3>
                            {results.recommendations && Object.keys(results.recommendations).length > 0 ? (
                                <ul>
                                    {Object.entries(results.recommendations).map(([cat, val]) => (
                                        <li key={cat}><span>{cat}</span> <span>INR {val}/mo</span></li>
                                    ))}
                                </ul>
                            ) : (
                                <p>Your spending looks well-optimized!</p>
                            )}
                        </div>
                        
                        <div className="result-card">
                            <h3>Predicted Monthly Budget</h3>
                             {results.budget && Object.keys(results.budget).length > 0 ? (
                                <ul>
                                    {Object.entries(results.budget).map(([cat, val]) => (
                                        <li key={cat}><span>{cat}</span> <span>INR {val}</span></li>
                                    ))}
                                </ul>
                            ) : (
                                <p>Could not generate a budget prediction.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;