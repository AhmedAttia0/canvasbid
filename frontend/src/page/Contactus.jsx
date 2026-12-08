import React from "react";
import Navbar from "../component/Navbar";

const Contact = () => {
  function handleSubmit(e) {
    e.preventDefault();
    window.alert("just a demo contact");
  }
  return (
    <>
      <Navbar />

      <section className="bg-slate-50 py-20 w-full">
        <div className="w-full grid lg:grid-cols-2 gap-16 items-center">
          <div className="px-6 lg:px-20">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">
              Get in Touch with CanvasBid
            </h2>

            <p className="text-slate-600 text-lg mb-8 leading-relaxed">
              Questions about an active auction, artwork authentication, or
              artist onboarding? Reach out to our curatorial and support team
              and we will respond promptly.
            </p>

            <div className="space-y-4 text-slate-600">
              <p>Curatorial Desk: support@canvasbid.art</p>
              <p>Global Collector &amp; Artist Support</p>
              <p>Typical response time: within 24 hours</p>
            </div>
          </div>

          <div className="px-6 lg:px-20">
            <div className="w-full bg-white border border-slate-200 p-6 sm:p-10 rounded-2xl shadow-xl">
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    required
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Subject
                  </label>
                  <input
                    type="text"
                    placeholder="What can we help you with?"
                    required
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Message
                  </label>
                  <textarea
                    rows="5"
                    placeholder="Write your message here..."
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  className="cursor-pointer w-full py-3 rounded-lg !bg-[#FF9E0C] hover:bg-blue-700 text-white font-semibold transition transform hover:scale-[1.02]"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
