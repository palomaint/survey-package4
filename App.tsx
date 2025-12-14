import React, { useState } from 'react';
import Hero from './components/Hero';
import Quiz from './components/Quiz';
import Results from './components/Results';
import { QUESTIONS } from './constants';

function App() {
  const [view, setView] = useState<'hero' | 'quiz' | 'results'>('hero');
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStartQuiz = () => {
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sendDataToWix = async (data: Record<string, string>) => {
    // --- WIX INTEGRATION ---
    // Endpoint: https://www.pedalandpause.com/_functions/submitQuiz
    const WIX_ENDPOINT = 'https://www.pedalandpause.com/_functions/submitQuiz';

    try {
      const response = await fetch(WIX_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data["email"],
          answers: data
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.warn(`Wix Error: ${response.status}`, text);
      } else {
        const json = await response.json();
        console.log("Wix success:", json);
      }
    } catch (error) {
      // We log the error but don't block the user flow
      console.warn("Network Error:", error);
    }
  };

  const handleQuizComplete = async (answers: Record<string, string>) => {
    setUserAnswers(answers);
    setIsSubmitting(true);
    
    // Attempt to save, but don't crash if it fails. 
    // We await it so the "Processing..." state is visible.
    await sendDataToWix(answers);
    
    setIsSubmitting(false);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setUserAnswers({});
    setView('hero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#545454] font-sans selection:bg-[#fe5657] selection:text-white pb-20">
      
      {/* Main Content Area */}
      <main className="container mx-auto px-4 pt-12 md:pt-20">
        
        {view === 'hero' && (
          <div className="animate-fade-in">
             <Hero onStart={handleStartQuiz} />
          </div>
        )}

        {view === 'quiz' && (
          <div className="animate-slide-up">
            <div className="text-center mb-10">
                <h2 className="text-2xl font-bold mb-2">Build Your Perfect Experience</h2>
                <p className="text-gray-400">Step-by-step to your ideal cycling holiday</p>
            </div>
            <Quiz 
              questions={QUESTIONS} 
              onComplete={handleQuizComplete}
              isSubmitting={isSubmitting}
            />
          </div>
        )}

        {view === 'results' && (
          <Results 
            answers={userAnswers} 
            onRestart={handleRestart} 
          />
        )}

      </main>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

export default App;