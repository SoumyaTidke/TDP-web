import FeedbackForm from "../components/FeedbackForm";
import TextPage from "../components/TextPage";

export default function Contact() {
  return (
    <div className="space-y-8">
      <TextPage ns="contact" />
      <div className="max-w-3xl">
        <FeedbackForm />
      </div>
    </div>
  );
}