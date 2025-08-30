import React from "react";
import "../styles/Instructor.css";
import instructorImage from "../assets/profile.png";

const Instructor = () => {
  return (
    <div className="instructor-page">
      <div className="instructor-card">
        <div className="instructor-image">
          <img src={instructorImage} alt="Instructor" />
        </div>
        <div className="instructor-info">
          <h1>Amit Kumar Ray</h1>
          <h4>@BCA Student</h4>
          <p>
            Hello! I'm Amit Kumar Ray, a passionate BCA student and aspiring MERN stack developer with strong skills in building responsive and scalable applications. With hands-on experience in HTML, CSS, JavaScript, React.js, Node.js, Express.js, and MongoDB, I am continuously learning and enhancing my problem-solving abilities. I enjoy working on real-world projects and am dedicated to growing my expertise in web development and programming. Join me on this journey of exploring technology and creating impactful solutions!
          </p>
          <div className="social-links">
            <a
              href="https://github.com/royamit1503"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/amit-kumar-rayhw/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href="https://www.youtube.com/@technicalcommunicationknowledg"
              target="_blank"
              rel="noopener noreferrer"
            >
              Youtube
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Instructor;
