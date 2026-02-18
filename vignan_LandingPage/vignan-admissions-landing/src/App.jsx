import React from 'react';
import './responsive.css';

import Header from './components/Header';
import Hero from './components/Hero';
import ImportantDates from './components/ImportantDates';
import Process from './components/Process';
import WhyVignan from './components/WhyVignan';
import About from './components/About';
import Programs from './components/Programs';
import EntranceExams from './components/EntranceExams';
import Placements from './components/Placements';
import SuccessStories from './components/SuccessStories';
import Rankings from './components/Rankings';
import LifeAtVignan from './components/LifeAtVignan';
import GlobalNetwork from './components/GlobalNetwork';
import ExploreCampuses from './components/ExploreCampuses';
import Recruiters from './components/Recruiters';
import Testimonials from './components/Testimonials';
import Queries from './components/Queries';
import Footer from './components/Footer';

const App = () => {
  return (
    <div className="app-container">

      <Header />
      <Hero />
      <ImportantDates />
      <About />
      <GlobalNetwork />
      <WhyVignan />
      <Process />
      <Programs />
      <EntranceExams />
      <Placements />
      <SuccessStories />
      <Rankings />
      <LifeAtVignan />
      <ExploreCampuses />
      <Testimonials />
      <Queries />
      <Footer />
    </div>
  );
};

export default App;
