import axios from 'axios';
import React from 'react';

// The address is assembled in the browser so it is not published as plain text in the
// prerendered HTML or the JavaScript bundle, which keeps scrapers from harvesting it.
function EmailLink() {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  if (!ready) {
    return <span>Shown when JavaScript is enabled. You can also use the form below.</span>;
  }
  const address = ['scottcl', 'outlook.com'].join('@');
  return <a href={'mailto:' + address}>{address}</a>;
}

class Contact extends React.Component {

    state: any = { showErrorToast: false, showSuccessToast: false, disableButton: false, email: "", name: "", subject: "", message: "" };
    constructor(props: any) {
        super(props);
        this.handleInputChange = this.handleInputChange.bind(this);
    }

    handleInputChange(event: any) {
        const target = event.target;
        const value = target.type === "checkbox" ? target.checked : target.value;
        const name = target.name;
        this.setState({
            [name]: value,
        });
    }
    showToast = (key: 'showSuccessToast' | 'showErrorToast') => {
        this.setState({ [key]: true });
        window.setTimeout(() => this.setState({ [key]: false }), 4000);
    };

    submitForm = (e: any) => {
        e.preventDefault();
        e.stopPropagation();
        var form = e.currentTarget;
        if (!form || form.checkValidity() === false) {
            e.preventDefault();
            return;
        }
        this.setState({ disableButton: true });

        // Shared email service endpoint (replaces the Azure Function).
        const apiUrl = (import.meta as any).env?.VITE_EMAIL_API_URL
            || "https://us-central1-nichecloud-email-services.cloudfunctions.net/submitContactForm";
        const siteKey = "6LcXrTouAAAAAKWnpo1YVjNfqtfmFPNBpy3OB6br";

        const send = (botToken: string) => {
            const request = {
                formId: "portfolio-contact",
                name: this.state?.name,
                email: this.state?.email,
                subject: this.state?.subject,
                message: this.state?.message,
                botToken: botToken,
            };
            axios.post(apiUrl, request, { headers: { 'Content-Type': 'application/json' } }).then(() => {
                this.showToast('showSuccessToast');
            }).catch(() => {
                this.showToast('showErrorToast');
            }).finally(() => {
                this.setState({ disableButton: false });
            });
        };

        const grecaptcha = (window as any).grecaptcha;
        if (grecaptcha && grecaptcha.execute) {
            grecaptcha.ready(() => {
                grecaptcha.execute(siteKey, { action: 'submit' }).then((token: string) => {
                    send(token);
                }).catch(() => {
                    send('');
                });
            });
        } else {
            send('');
        }
    }
    render() {
        return (
            <div className="contact">
                <div className="container">
                    <section className="contact-section">
                        <h1 className="section-title">Contact</h1>
                        <p className="mb-4">If you'd like to reach me, please send an email or use the form below. I will try to get back to you as soon as possible.
                            <br></br><a href="https://tidycal.com/scottcl" id="tidycal-link" target='_blank' rel="noreferrer">You may also schedule time with me.</a>
                        </p>
                        <div className="contact-cards-wrapper">
                            <div className="contact-card">
                                <h2 className="contact-card-title">Email</h2>
                                <p className="contact-card-content"><EmailLink /></p>
                            </div>
                        </div>
                        <form onSubmit={this.submitForm} className="contact-form">
                            <div className="form-group form-group-name">
                                <label htmlFor="name" className="sr-only">Your Name</label>
                                <input type="text" name="name" id="name" className="form-control" placeholder="YOUR NAME" required value={this.state?.name} onChange={this.handleInputChange} />
                            </div>
                            <div className="form-group form-group-email">
                                <label htmlFor="email" className="sr-only">Your Email</label>
                                <input type="email" name="email" id="email" className="form-control" placeholder="YOUR EMAIL" required value={this.state?.email} onChange={this.handleInputChange} />
                            </div>
                            <div className="form-group form-group-subject">
                                <label htmlFor="subject" className="sr-only">Subject</label>
                                <input type="text" name="subject" id="subject" className="form-control" placeholder="SUBJECT" required value={this.state?.subject} onChange={this.handleInputChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="message" className="sr-only">Message</label>
                                <textarea name="message" id="message" className="form-control" placeholder="MESSAGE" rows={5} required value={this.state?.message} onChange={this.handleInputChange}></textarea>
                            </div>
                            <button type="submit" className="btn btn-primary form-submit-btn" disabled={this.state.disableButton}><i className="fas fa-paper-plane mr-2"></i>SEND MESSAGE</button>
                        </form>
                    </section>
                    {this.state.showErrorToast && (
                        <div className="notice notice--error" role="alert">
                            <span className="notice__icon" aria-hidden="true">!</span>
                            <span>An error occurred sending your message</span>
                            <button type="button" className="notice__close" onClick={() => this.setState({ showErrorToast: false })} aria-label="Dismiss notification">&times;</button>
                        </div>
                    )}
                    {this.state.showSuccessToast && (
                        <div className="notice notice--success" role="status">
                            <span className="notice__icon" aria-hidden="true">&#10003;</span>
                            <span>Message sent!</span>
                            <button type="button" className="notice__close" onClick={() => this.setState({ showSuccessToast: false })} aria-label="Dismiss notification">&times;</button>
                        </div>
                    )}

                    {/* <div className="calendly-inline-widget" data-url="https://calendly.com/scottlewis" ></div>
                        <script type="text/javascript" src="https://assets.calendly.com/assets/external/widget.js" async></script> */}
                </div>
            </div>

        );
    }

}

export default Contact;