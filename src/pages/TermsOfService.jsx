export default function TermsOfService() {
  return (
    <article>
      <h1 className="display text-3xl sm:text-4xl mb-2">Terms of Service</h1>
      <p className="text-sm text-muted mb-12">Last updated: October 24, 2026</p>

      <div className="space-y-8 text-muted leading-relaxed">
        {/* Introduction */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the Prometheus Coach mobile application and website
            (the &quot;Service&quot;), operated by Peakforce GmbH (&quot;we&quot;, &quot;us&quot;,
            &quot;our&quot;), you agree to be bound by these Terms of Service. If you do not agree
            to these terms, do not use the Service.
          </p>
        </section>

        {/* Service Description */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">2. Service Description</h2>
          <p>
            Prometheus Coach is an AI-powered fitness coaching platform that provides
            personalized training programs, exercise form analysis, and health-related
            guidance. The Service uses artificial intelligence and is not a substitute for
            professional medical advice, diagnosis, or treatment.
          </p>
          <p className="mt-3">
            <strong className="text-ink">Important:</strong> Always consult a qualified
            healthcare provider before starting any new fitness program. You use the Service
            at your own risk.
          </p>
        </section>

        {/* Account */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">3. Account Registration</h2>
          <p>
            To use certain features, you must create an account. You agree to provide accurate
            information and keep it up to date. You are responsible for maintaining the security
            of your account credentials. You must be at least 13 years old to create an account.
            If you are below the age of digital consent where you live &mdash; in the EU and EEA
            this is set nationally and ranges from 13 to 16 &mdash; you need permission from a
            parent or guardian. Users under 13 cannot access the community features.
          </p>
          <p className="mt-3">
            We reserve the right to suspend or terminate accounts that violate these terms or
            remain inactive for an extended period.
          </p>
        </section>

        {/* Subscriptions & Payments */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">4. Subscriptions &amp; Payments</h2>
          <p>
            Some features require a paid subscription. Subscriptions are billed through the
            Google Play Store or Apple App Store (&quot;Store&quot;). Payment terms, renewal,
            and cancellation are governed by the respective Store&apos;s policies.
          </p>
          <ul className="list-disc list-inside space-y-2 mt-3">
            <li>Free trials may be offered; you will be charged when the trial ends unless you cancel beforehand</li>
            <li>Subscriptions auto-renew unless cancelled at least 24 hours before the current period ends</li>
            <li>Refunds are handled by the respective Store according to their refund policies</li>
          </ul>
        </section>

        {/* Acceptable Use */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">5. Acceptable Use</h2>
          <p className="mb-3">You agree not to:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>Use the Service for any unlawful purpose</li>
            <li>Attempt to gain unauthorized access to our systems or other users&apos; accounts</li>
            <li>Reverse engineer, decompile, or disassemble the Service</li>
            <li>Use the Service to develop a competing product</li>
            <li>Upload malicious content or interfere with the Service&apos;s operation</li>
            <li>Share your account credentials with third parties</li>
            <li>Scrape, crawl, or otherwise extract data from the Service in an automated manner</li>
          </ul>
        </section>

        {/* Intellectual Property */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">6. Intellectual Property</h2>
          <p>
            The Prometheus software &mdash; including its source code, AI models, and
            algorithms &mdash; is owned by Daniele Pauli and licensed to Peakforce GmbH, which
            operates the Service. The Prometheus name and logo are likewise owned by Daniele Pauli
            and licensed to Peakforce GmbH. All other content, including text and graphics, is owned
            by Peakforce GmbH or its licensors. All of it is protected
            by international copyright, trademark, and other intellectual property laws.
          </p>
          <p className="mt-3">
            You retain ownership of any personal data and content you provide. By using the
            Service, you grant us a limited license to process your data as described in our
            Privacy Policy.
          </p>
        </section>

        {/* AI-Generated Content */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">7. AI-Generated Content</h2>
          <p>
            The Service uses artificial intelligence to generate training recommendations,
            form analysis, and coaching advice. AI-generated content is provided &quot;as is&quot;
            and may not always be accurate or appropriate for your individual circumstances.
          </p>
          <p className="mt-3">
            We do not guarantee the accuracy, completeness, or suitability of any AI-generated
            content. Always use your own judgment and consult professionals when needed.
          </p>
        </section>

        {/* Limitation of Liability */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">8. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, Peakforce GmbH shall not be liable for
            any indirect, incidental, special, consequential, or punitive damages, including but
            not limited to loss of profits, data, or health, resulting from your use of the
            Service.
          </p>
          <p className="mt-3">
            Our total liability for any claims arising from or related to the Service shall not
            exceed the amount you paid us in the 12 months prior to the claim.
          </p>
        </section>

        {/* Disclaimers */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">9. Disclaimers</h2>
          <p>
            The Service is provided &quot;as is&quot; and &quot;as available&quot; without
            warranties of any kind, whether express or implied, including but not limited to
            implied warranties of merchantability, fitness for a particular purpose, and
            non-infringement.
          </p>
          <p className="mt-3">
            We do not warrant that the Service will be uninterrupted, error-free, or secure.
            We are not responsible for any injuries sustained while following training
            recommendations.
          </p>
        </section>

        {/* Termination */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">10. Termination</h2>
          <p>
            You may terminate your account at any time through the app settings or by contacting
            us. We may terminate or suspend your account for violating these terms. Upon
            termination, your right to use the Service ceases immediately.
          </p>
          <p className="mt-3">
            For details on data deletion after account termination, see our{' '}
            <a href="/goodbye" className="text-accent-dark hover:text-accent underline underline-offset-4">Account &amp; Data Deletion</a>{' '}
            page and{' '}
            <a href="/privacy" className="text-accent-dark hover:text-accent underline underline-offset-4">Privacy Policy</a>.
          </p>
        </section>

        {/* Governing Law */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">11. Governing Law</h2>
          <p>
            These Terms shall be governed by and construed in accordance with Swiss law. Any
            disputes arising from these Terms shall be subject to the exclusive jurisdiction of
            the courts at the registered office of Peakforce GmbH in Zollikon, Canton of Zürich,
            Switzerland.
          </p>
          <p className="mt-3">
            If you are a consumer in the EU, you also benefit from any mandatory provisions of
            the consumer protection laws of your country of residence.
          </p>
        </section>

        {/* Changes */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">12. Changes to These Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. We will notify you of
            material changes by posting the updated Terms on this page and updating the
            &quot;Last updated&quot; date. Your continued use of the Service after any changes
            constitutes acceptance of the updated Terms.
          </p>
        </section>

        {/* Contact */}
        <section className="card rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">13. Contact Us</h2>
          <p>
            If you have questions about these Terms, please contact us:
          </p>
          <ul className="mt-3 space-y-1">
            <li><strong className="text-ink">Email:</strong>{' '}
              <a href="mailto:hello@peakforce-solutions.com" className="text-accent-dark hover:text-accent underline underline-offset-4">
                hello@peakforce-solutions.com
              </a>
            </li>
            <li><strong className="text-ink">Company:</strong> Peakforce GmbH</li>
            <li><strong className="text-ink">Address:</strong> Niederfelbenweg 4, 8702 Zollikon, Switzerland</li>
          </ul>
        </section>
      </div>
    </article>
  )
}
