import Hero from "../components/Hero";
import PageLoader from "../common/PageLoader";
import Ribbons from '../common/Ribbons'
import CollegyDashboard from '../components/CollegyDashboard'
import Mission from "../components/Mission";
import NewsCuttings from "../components/NewsCuttings";

import VideoReviews from "../components/VideoReviews";
import StudentWallOfProof from "../components/StudentWallOfProof";
import ExpertsReview from "../components/ExpertsReview";
import Awards from "../components/Awards";
import WhyChooseUs from "../components/WhyChooseUs";
import YouTubeShowcase from "../components/YouTubeShowcase";
import FAQ from "../components/FAQ";
import NewAgeSchools from "../components/NewAgeSchools";
import CollegeShowcase from "../components/CollegeShowcase";
import StudyAbroad from "../components/StudyAbroad";
import AdmissionModes from "../components/AdmissionModes";
import LuckyDrawWidget from "../components/LuckyDrawWidget";



export default function Home() {
  return (
    <PageLoader borderColor="#2667ff" autoRevealDelay={500}>
      <div className="relative  overflow-hidden bg-gradient-to-br from-indigo-50 via-blue-50 to-blue-100">
         {/* <Ribbons
    baseThickness={30}
    colors={["#2667ff"]}
    speedMultiplier={0.5}
    maxAge={500}
    enableFade={false}
    enableShaderEffect={false}
  /> */}

        <Hero />
      <Mission/>
      <CollegyDashboard/>
      <VideoReviews/> 
 
<div id="lucky-draw-start" />
<StudentWallOfProof />
<AdmissionModes />
 <CollegeShowcase/>
<NewsCuttings />
<ExpertsReview />
<Awards />
<WhyChooseUs />
<div id="lucky-draw-end" />
<LuckyDrawWidget />
      <YouTubeShowcase/>
      <NewAgeSchools/>
     
      <StudyAbroad/>
       <FAQ/>

      
 
       
      </div>
    </PageLoader>
  );
}
