import React, { useMemo } from 'react';
import { PACKAGES } from '../constants';
import { Star, RefreshCw, Mail, CheckCircle, Info, Wine, Users, Bike } from 'lucide-react';
import { Package } from '../types';

interface ResultsProps {
  answers: Record<string, string>;
  onRestart: () => void;
}

const Results: React.FC<ResultsProps> = ({ answers, onRestart }) => {
  
  // Logic to check if this is a Custom Inquiry (Custom duration OR Group of 3+)
  const isCustomInquiry = useMemo(() => {
    return answers['duration'] === 'custom' || answers['group_size'] === 'group';
  }, [answers]);

  // Logic to determine the best package
  const recommendation = useMemo((): Package | null => {
    if (isCustomInquiry) return null;

    // 1. Strict Montañas Vacias Logic
    const isStrictMV = 
      answers['bikepacking'] === 'yes_bikepacking' &&
      answers['sport_type'] === 'gravel' &&
      answers['duration'] === '5_days' &&
      answers['level'] === 'advanced';

    if (isStrictMV) {
      return PACKAGES.find(p => p.id === 'mv_challenge') || null;
    }

    // 2. Pedal and Pause (Culture) Logic
    // ONLY if 3 Days AND (Leisure OR Intermediate)
    const isPedalAndPause = 
        answers['culture'] === 'yes_culture' && 
        answers['duration'] === '3_days' && 
        (answers['level'] === 'beginner' || answers['level'] === 'intermediate');

    if (isPedalAndPause) {
       if (answers['meal_preference'] === 'self_catered') {
         return PACKAGES.find(p => p.id === '3d_pp_sc') || null;
       }
       return PACKAGES.find(p => p.id === '3d_pp') || null;
    }

    // 3. Standard Logic
    const durationTag = answers['duration'] === '5_days' ? '5_days' : '3_days';
    const guideTag = answers['guide_type'] === 'guided' ? 'guided' : 'unguided';
    const mealTag = answers['meal_preference'] || 'half_board';

    // Attempt Exact Match
    let match = PACKAGES.find(pkg => 
      pkg.matchTags.includes(durationTag) && 
      pkg.matchTags.includes(guideTag) && 
      pkg.matchTags.includes(mealTag)
    );

    if (match) return match;

    // Fallback Logic (Relax Meal Preference)
    match = PACKAGES.find(pkg => 
      pkg.matchTags.includes(durationTag) && 
      pkg.matchTags.includes(guideTag)
    );

    return match || PACKAGES[1]; // Default fallback
  }, [answers, isCustomInquiry]);

  // Determine Extra Notes
  const needsBike = answers['bike_rental'] && answers['bike_rental'] !== 'no_own_bike';
  const showWineNote = answers['culture'] === 'yes_culture' && recommendation?.id !== '3d_pp' && recommendation?.id !== '3d_pp_sc';
  const showNonCyclingPartnerNote = answers['group_size'] === 'partner_non_cycling';
  const showDoubleBookingNote = answers['group_size'] === 'double';

  if (isCustomInquiry) {
    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in bg-white rounded-3xl shadow-2xl p-10 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={40} className="text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-brand-dark mb-4">Inquiry Received</h2>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                Thank you! Because you selected a <strong>{answers['duration'] === 'custom' ? 'custom duration' : 'group booking (3+)'}</strong>, 
                we need to craft a specific itinerary for you. We have received your preferences and will be in touch via email shortly.
            </p>
            <button 
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-8 py-3 bg-brand-dark text-white rounded-xl hover:bg-black transition-colors"
            >
                <RefreshCw size={18} />
                Return Home
            </button>
        </div>
    );
  }

  if (!recommendation) return null;

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-brand-dark mb-4">We found your perfect ride!</h2>
        <p className="text-gray-500">Based on your preferences, we recommend:</p>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row mb-8">
        {/* Image Section */}
        <div className="md:w-1/2 relative h-64 md:h-auto">
          <img 
            src={recommendation.imageUrl} 
            alt={recommendation.title} 
            className="w-full h-full object-cover absolute inset-0"
          />
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-1 rounded-full text-brand-dark font-bold text-sm flex items-center gap-1 shadow-lg">
            <Star size={14} className="text-brand-red fill-current" />
            Top Match
          </div>
        </div>

        {/* Content Section */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <h3 className="text-3xl font-bold text-brand-dark mb-4">{recommendation.title}</h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {recommendation.description}
          </p>

          <div className="space-y-3 mb-8">
            <p className="font-semibold text-sm text-brand-dark uppercase tracking-wider">Highlights:</p>
            {recommendation.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-3 text-gray-700">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-red"></div>
                {feature}
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <a 
              href={recommendation.bookingUrl} 
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-brand-red text-white font-bold py-4 rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-200 transform hover:-translate-y-0.5"
            >
              Book This Package Now
            </a>
            <div className="flex gap-4">
               <button 
                  onClick={onRestart}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-500 py-3 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-colors font-medium"
                >
                  <RefreshCw size={18} />
                  Retake Quiz
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Extras & Notes Section */}
      <div className="bg-gray-100 rounded-2xl p-6 md:p-8 space-y-4 border border-gray-200">
         <h4 className="font-bold text-brand-dark flex items-center gap-2">
            <Info size={20} className="text-brand-red" />
            Important details for your booking
         </h4>
         
         {needsBike && (
             <div className="flex items-start gap-3 text-gray-600 text-sm">
                 <Bike size={18} className="mt-0.5 shrink-0 text-gray-400" />
                 <p>
                    <strong>Bike Rental:</strong> You indicated you need a bike. Rental is available for an additional price that can be added after booking.
                 </p>
             </div>
         )}

         {showWineNote && (
             <div className="flex items-start gap-3 text-gray-600 text-sm">
                 <Wine size={18} className="mt-0.5 shrink-0 text-gray-400" />
                 <p>
                    <strong>Wine & Culture:</strong> You were interested in culture, but based on your other preferences (duration/level), we matched you with a standard cycling package. A Wine Tour can be added as an extra for <strong>€40 pp</strong>.
                 </p>
             </div>
         )}

         {showNonCyclingPartnerNote && (
             <div className="flex items-start gap-3 text-gray-600 text-sm">
                 <Users size={18} className="mt-0.5 shrink-0 text-gray-400" />
                 <p>
                    <strong>Non-Cycling Partner:</strong> Your partner can join! They can be added as an extra for <strong>€50 per night</strong>.
                 </p>
             </div>
         )}

         {showDoubleBookingNote && (
             <div className="flex items-start gap-3 text-gray-600 text-sm">
                 <Users size={18} className="mt-0.5 shrink-0 text-gray-400" />
                 <p>
                    <strong>Couples Booking:</strong> Since you are both cycling, please ensure you book <strong>two tours</strong> (select quantity: 2 or book twice) for the same package.
                 </p>
             </div>
         )}
         
         {!needsBike && !showWineNote && !showNonCyclingPartnerNote && !showDoubleBookingNote && (
            <p className="text-gray-500 text-sm ml-8">No additional extras required based on your selection.</p>
         )}
      </div>

      <div className="mt-12 text-center text-gray-400 text-sm">
        <p>Questions? <a href="mailto:info@pedalandpause.com" className="underline hover:text-brand-red">Contact us</a> directly.</p>
      </div>
    </div>
  );
};

export default Results;