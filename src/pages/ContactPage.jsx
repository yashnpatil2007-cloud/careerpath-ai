import { useState } from 'react'
import { Loader2, Mail, MapPin, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { submitContactMessage } from '../services/studentService'
import StatusAlert from '../components/StatusAlert'

export default function ContactPage() {
  const { user, isSupabaseConfigured } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)

  const validate = () => {
    const nextErrors = {}
    if (!formData.name.trim()) nextErrors.name = 'Please enter your full name.'
    if (!formData.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!formData.subject.trim()) nextErrors.subject = 'Please enter a subject.'
    if (!formData.message.trim() || formData.message.trim().length < 15) {
      nextErrors.message = 'Please enter a message of at least 15 characters.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const result = await submitContactMessage({
        ...formData,
        userId: user?.id || null,
      })

      if (result.submitted) {
        setStatus({
          variant: 'success',
          title: 'Message Submitted',
          message: result.message,
        })
        setFormData({ name: '', email: '', subject: '', message: '' })
      } else {
        setStatus({
          variant: 'warning',
          title: 'Submission Unavailable in Demo Mode',
          message:
            'No backend submission endpoint is connected because Supabase credentials are not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (with supabase/schema.sql) to store inquiries.',
        })
      }
    } catch (err) {
      setStatus({
        variant: 'error',
        title: 'Submission Failed',
        message: err.message || 'Unable to submit your message right now.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="py-12 lg:py-16">
      <div className="container-page">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Contact Us
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Get in Touch With the CareerPath AI Team
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Have questions about the student assessment, career pathways, or institutional
              partnerships? Send us a message below.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Info Column */}
            <div className="space-y-5 lg:col-span-5">
              <div className="card-surface p-6">
                <h2 className="text-base font-bold text-navy-900">Platform Information</h2>
                <div className="mt-5 space-y-4 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="font-semibold text-navy-900">General & Student Inquiries</p>
                      <p className="text-xs text-slate-500">
                        Submitted inquiries are stored in Supabase <code className="font-mono">contact_messages</code> when configured.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="font-semibold text-navy-900">Platform Status</p>
                      <p className="text-xs text-slate-500">
                        {isSupabaseConfigured
                          ? 'Supabase backend connected — contact form submissions are live.'
                          : 'Running in Demo Mode — backend contact storage is currently disconnected.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {!isSupabaseConfigured && (
                <StatusAlert variant="info" title="Backend Connection Notice">
                  Because Supabase environment variables are not set, submitting this form will
                  honestly report that no remote endpoint is connected rather than faking delivery.
                </StatusAlert>
              )}
            </div>

            {/* Form Column */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="card-surface space-y-5 p-6 sm:p-8"
              >
                {status && (
                  <StatusAlert variant={status.variant} title={status.title}>
                    {status.message}
                  </StatusAlert>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="label-text">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="input-field"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="label-text">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="student@example.edu"
                      className="input-field"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="label-text">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Feedback on CareerPath AI assessment"
                    className="input-field"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="label-text">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Write your question or feedback..."
                    className="input-field resize-y"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
