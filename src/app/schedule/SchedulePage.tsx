import { useState } from 'react'
import Header from '../shared/Header'
import Footer from '../shared/Footer'

export default function SchedulePage() {
  const [iframeLoaded, setIframeLoaded] = useState(false)

  return (
    <>
      <Header />
      
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}>
        <style>
          {`
            .schedule-container {
              background: #f8fafc;
              border-radius: 16px;
              padding: 32px;
              box-shadow: 0 4px 20px rgba(0,0,0,0.1);
              transition: all 0.3s ease;
            }
            .schedule-container:hover {
              box-shadow: 0 8px 30px rgba(22, 163, 74, 0.2);
            }
            .schedule-header {
              text-align: center;
              margin-bottom: 32px;
            }
            .schedule-title {
              color: #16a34a;
              font-size: 32px;
              font-weight: 700;
              margin: 0 0 8px 0;
            }
            .schedule-subtitle {
              color: #6b7280;
              font-size: 16px;
              margin: 0;
            }
            iframe {
              border: none;
              border-radius: 12px;
              width: 100%;
              height: 700px;
            }
            .contact-section {
              text-align: center;
              margin-top: 32px;
              padding: 24px;
              background: white;
              border-radius: 12px;
            }
            .contact-email {
              color: #16a34a;
              font-size: 18px;
            }
          `}
        </style>
        
        <div className="schedule-container">
          <div className="schedule-header">
            <h1 className="schedule-title">Schedule with Me</h1>
            <p className="schedule-subtitle">View my availability and book a time to work together</p>
          </div>
          
          {!iframeLoaded && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#6b7280' }}>Loading calendar...</p>
            </div>
          )}
          
          <div id="tidycal-container"></div>
          
          <script>
            {`(function() {
              var container = document.getElementById('tidycal-container');
              
              if (typeof tidycalEmbed === 'undefined') {
                // Fall back to TidyCal public link if embed not available
                container.innerHTML = '<iframe src="https://cal.com/scottcl88" width="100%" height="700" style="border:none;border-radius:12px;"></iframe>';
              } else {
                tidycalEmbed({
                  uid: 'scottcl88',
                  containerId: 'tidycal-container'
                });
              }
            })()`}
          </script>

          <div className="contact-section">
            <p style={{ color: '#6b7280', margin: 0 }}>
              Prefer email? Reach out directly at:&nbsp;
            </p>
            <a href="mailto:info@scottcl.com" className="contact-email">
              info@scottcl.com
            </a>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  )
}
