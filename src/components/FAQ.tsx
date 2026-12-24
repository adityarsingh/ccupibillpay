export default function FAQ() {
    const faqs = [
        {
            q: "Is it safe to enter my card number?",
            a: "The UPI ID is made in your browser. This site does not store or send your card or mobile digits. If you tap Google Pay or PhonePe, the ID is passed to that app."
        },
        {
            q: "What is the transaction limit?",
            a: "Limits depend on your bank and UPI app. Check them before you pay."
        },
        {
            q: "Which banks are supported?",
            a: "SBI Card, IDFC FIRST Bank, American Express, Axis Bank, ICICI Bank and AU Small Finance Bank. HDFC and Yes Bank are not listed because we could not find an official UPI ID format for them. Use your bank's app instead."
        },
        {
            q: "How long does settlement take?",
            a: "It depends on your bank. Pay before the due date and check that the payment shows on your card."
        }
    ];

    return (
        <section className="py-24 px-4">
            <div className="max-w-3xl mx-auto">
                <h2 className="text-3xl font-bold text-white mb-12 text-center">Frequently Asked Questions</h2>

                <div className="space-y-4">
                    {faqs.map((item, idx) => (
                        <div key={idx} className="p-6 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                            <h3 className="text-lg font-medium text-white mb-2">{item.q}</h3>
                            <p className="text-gray-400 leading-relaxed">{item.a}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
