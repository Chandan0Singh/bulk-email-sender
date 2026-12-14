
"use client";

import { useState, useRef } from "react";

import {
  LayoutDashboard,
  Send,
  Mail,
  FileText,
  Users,
  Tag,
  MailCheck,
  UserCircle,
  ShieldCheck,
  LogOut,
  Lightbulb,
  Settings,
  FileSpreadsheet,
  Info,
  CheckCircle,
  Table,
  RefreshCcw,
  Files,
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  MoreHorizontal,
  FileEdit,
  AlertCircle,
} from "lucide-react";

// const API_URL = "http://localhost:5000/api";
const API_URL = "https://bulk-email-sender-05ky.onrender.com/api";

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "Instant Campaign", icon: Send, active: true },
      { label: "Individual Emails", icon: Mail },
      { label: "Email Templates", icon: FileText },
      { label: "Email Contacts", icon: Users },
      { label: "Contact Tags", icon: Tag },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [{ label: "Email Accounts", icon: MailCheck }],
  },
  {
    title: "ACCOUNT",
    items: [
      { label: "Profile", icon: UserCircle },
      { label: "Security", icon: ShieldCheck },
    ],
  },
];

const guidelines = [
  "Email addresses should be in Column C (3rd column).",
  "Maximum 10,000 email addresses per campaign.",
  "Only .xlsx and .xls file formats are supported.",
  "Write compelling subject lines for better open rates.",
];

export default function Home() {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");

  // Excel preview states
  const [recipients, setRecipients] = useState([]);
  const [invalidRows, setInvalidRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  // Campaign states
  const [sending, setSending] = useState(false);
  const [campaignResult, setCampaignResult] = useState(null);
  const [campaignError, setCampaignError] = useState("");

  const fileInputRef = useRef(null);

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  // Upload and process Excel file
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setRecipients([]);
    setInvalidRows([]);
    setUploadError("");
    setUploadSuccess("");
    setCampaignResult(null);
    setCampaignError("");

    // File size validation
    if (selectedFile.size > 10 * 1024 * 1024) {
      setUploadError("File size must be less than 10MB.");
      return;
    }

    // File extension validation
    const allowedExtensions = [".xlsx", ".xls"];

    const extension = selectedFile.name
      .toLowerCase()
      .slice(selectedFile.name.lastIndexOf("."));

    if (!allowedExtensions.includes(extension)) {
      setUploadError("Only .xlsx and .xls files are allowed.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${API_URL}/campaigns/preview`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Excel processing failed."
        );
      }

      setRecipients(result.recipients || []);
      setInvalidRows(result.invalidRows || []);

      setUploadSuccess(
        result.message || "Excel processed successfully."
      );

    } catch (error) {
      console.error("Excel upload error:", error);

      setUploadError(
        error.message ||
        "Something went wrong while uploading the file."
      );

    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFile(null);
    setSubject("");
    setContent("");

    setRecipients([]);
    setInvalidRows([]);

    setUploadError("");
    setUploadSuccess("");

    setCampaignResult(null);
    setCampaignError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Send bulk campaign
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file || !uploadSuccess || uploadError) {
      alert("Please upload a valid Excel file first.");
      return;
    }

    if (loading || sending) return;

    if (recipients.length === 0) {
      alert("No valid recipients found.");
      return;
    }

    if (!subject.trim() || !content.trim()) {
      alert("Please enter email subject and content.");
      return;
    }

    // Confirm before sending
    const confirmed = window.confirm(
      `Are you sure you want to send this campaign to ${recipients.length} recipients?`
    );

    if (!confirmed) return;

    try {
      setSending(true);
      setCampaignResult(null);
      setCampaignError("");

      const response = await fetch(
        `${API_URL}/campaigns/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            recipients,
            subject,
            content,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Campaign sending failed."
        );
      }

      setCampaignResult(result);

    } catch (error) {
      console.error("Campaign error:", error);

      setCampaignError(
        error.message || "Something went wrong while sending."
      );

    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f4f6fb]">

      {/* SIDEBAR */}
      <aside className="sidebar fixed left-0 top-0 z-30 flex h-screen w-[250px] flex-col text-gray-300">

        {/* Logo */}
        <div className="border-b border-white/10 px-6 py-5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-500">
            <Mail size={23} className="text-white" />
          </div>

          <h1 className="mt-2 text-lg font-bold text-white">
            BulkMailer
          </h1>

          <p className="mt-1 text-[10px] tracking-widest text-purple-300">
            PROFESSIONAL EMAIL MARKETING
          </p>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          {navigation.map((group) => (
            <div key={group.title} className="mb-8">

              <p className="mb-4 px-3 text-[10px] tracking-widest text-gray-500">
                {group.title}
              </p>

              <nav className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.label}
                      type="button"
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                        item.active
                          ? "active-menu text-white"
                          : "hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={17} />

                      {item.label}

                      {item.active && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-purple-400" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            className="flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-[250px] min-w-0 flex-1">

        {/* HEADER */}
        <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-8">

          <p className="text-xs text-gray-500">
            Dashboard
            <span className="mx-2">›</span>
            <span className="font-medium text-purple-600">
              Instant Campaign
            </span>
          </p>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-semibold text-white">
              A
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Welcome back,
              </p>

              <p className="text-sm font-semibold text-gray-800">
                Admin
              </p>
            </div>
          </div>
        </header>

        {/* PAGE BODY */}
        <div className="mx-auto max-w-[1600px] p-6 lg:p-8">

          {/* PAGE TITLE */}
          <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
                <Send size={23} />
                Create Instant Campaign
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Send bulk emails instantly by uploading an Excel file with email addresses.
              </p>
            </div>

            <button
              type="button"
              className="flex items-center gap-2 text-sm text-teal-600 hover:text-teal-700"
            >
              <Files size={16} />
              Manage Templates
            </button>
          </section>

          {/* TWO COLUMN LAYOUT */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">

            {/* CAMPAIGN FORM */}
            <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm xl:col-span-8">

              <div className="border-b border-gray-100 px-6 py-5">
                <h3 className="flex items-center gap-2 font-semibold text-gray-800">
                  <Settings size={18} />
                  Campaign Setup
                </h3>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-6 p-6"
              >

                {/* EXCEL UPLOAD */}
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FileSpreadsheet size={16} />
                    Excel File <span className="text-red-500">*</span>
                  </label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    disabled={loading || sending}
                    className="w-full cursor-pointer rounded-lg border border-gray-200 text-sm text-gray-500 file:mr-4 file:border-0 file:bg-gray-50 file:px-4 file:py-3 hover:file:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  {file && (
                    <p className="mt-2 text-xs text-gray-500">
                      Selected file: {file.name}
                    </p>
                  )}

                  {loading && (
                    <p className="mt-3 flex items-center gap-2 text-sm text-purple-600">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-purple-200 border-t-purple-600" />
                      Processing Excel file, please wait...
                    </p>
                  )}

                  {uploadError && (
                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      {uploadError}
                    </p>
                  )}

                  {uploadSuccess && (
                    <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      {uploadSuccess}
                    </p>
                  )}

                  <p className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                    <Info size={13} />
                    Upload an Excel file with email addresses in Column C. Max size: 10MB.
                  </p>
                </div>

                {/* EMAIL SUBJECT */}
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Mail size={16} />
                    Email Subject <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter your email subject line"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                {/* EMAIL CONTENT */}
                <div>
                  <label className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <FileEdit size={16} />
                    Email Content <span className="text-red-500">*</span>
                  </label>

                  {/* TOOLBAR */}
                  <div className="flex flex-wrap items-center gap-4 rounded-t-lg border border-gray-200 bg-gray-50 p-3">

                    {[Undo, Redo].map((Icon, index) => (
                      <button
                        type="button"
                        key={index}
                        className="text-gray-600 hover:text-purple-600"
                      >
                        <Icon size={16} />
                      </button>
                    ))}

                    <span className="text-gray-300">|</span>

                    <select className="bg-transparent text-xs text-gray-600 outline-none">
                      <option>Paragraph</option>
                      <option>Heading 1</option>
                      <option>Heading 2</option>
                    </select>

                    <select className="bg-transparent text-xs text-gray-600 outline-none">
                      <option>Arial</option>
                      <option>Inter</option>
                      <option>Georgia</option>
                    </select>

                    <select className="bg-transparent text-xs text-gray-600 outline-none">
                      <option>14px</option>
                      <option>16px</option>
                      <option>18px</option>
                      <option>24px</option>
                    </select>

                    <span className="text-gray-300">|</span>

                    {[
                      Bold,
                      Italic,
                      Underline,
                      Strikethrough,
                      List,
                      MoreHorizontal,
                    ].map((Icon, index) => (
                      <button
                        type="button"
                        key={index}
                        className="text-gray-600 hover:text-purple-600"
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={`Compose your email message here...

Example:

Hello {{name}},

We are happy to connect with {{company}}.

Regards,
StackCraft Team`}
                    className="min-h-[280px] w-full resize-y rounded-b-lg border border-t-0 border-gray-200 p-4 text-sm text-gray-700 outline-none focus:border-purple-400"
                  />

                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-400">
                    <span>
                      Personalization: {"{{name}}"} and {"{{company}}"}
                    </span>

                    <span>{wordCount} words</span>
                  </div>
                </div>

                {/* CAMPAIGN ERROR */}
                {campaignError && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    <AlertCircle size={18} className="shrink-0" />
                    {campaignError}
                  </div>
                )}

                {/* ACTION BUTTONS */}
                <div className="flex flex-wrap items-center justify-end gap-4 pt-2">

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={loading || sending}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 disabled:opacity-50"
                  >
                    <RefreshCcw size={15} />
                    Reset Form
                  </button>

                  <button
                    type="submit"
                    disabled={loading || sending}
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending Campaign...
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Send Campaign
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            {/* RIGHT SIDEBAR */}
            <div className="space-y-6 xl:col-span-4">

              {/* GUIDELINES */}
              <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Lightbulb size={17} />
                    Campaign Guidelines
                  </h3>
                </div>

                <div className="space-y-4 p-5">
                  {guidelines.map((item) => (
                    <p
                      key={item}
                      className="flex items-start gap-2 text-xs text-gray-600"
                    >
                      <CheckCircle
                        size={15}
                        className="shrink-0 text-teal-500"
                      />
                      {item}
                    </p>
                  ))}
                </div>
              </section>

              {/* EXCEL FORMAT */}
              <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Table size={17} />
                    Excel File Format
                  </h3>
                </div>

                <div className="p-5">

                  <div className="overflow-hidden rounded-lg border border-gray-200">
                    <table className="w-full text-left text-xs">

                      <thead className="bg-gray-50">
                        <tr>
                          {["A", "B", "C"].map((col) => (
                            <th
                              key={col}
                              className={`border-r border-gray-200 px-3 py-3 ${
                                col === "C"
                                  ? "bg-teal-50 text-teal-700"
                                  : ""
                              }`}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {[
                          ["Name", "Company", "john@example.com"],
                          ["Jane", "ABC Corp", "jane@company.com"],
                        ].map((row, index) => (
                          <tr
                            key={index}
                            className="border-t border-gray-200"
                          >
                            {row.map((cell, cellIndex) => (
                              <td
                                key={cellIndex}
                                className={`border-r border-gray-200 px-3 py-3 ${
                                  cellIndex === 2
                                    ? "bg-teal-50 font-medium text-teal-700"
                                    : ""
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>

                  <p className="mt-4 flex items-start gap-2 text-xs text-gray-400">
                    <Info size={14} className="shrink-0" />
                    Email addresses must be in Column C (highlighted in blue).
                  </p>
                </div>
              </section>
            </div>
          </div>

          {/* RECIPIENT PREVIEW */}
          {uploadSuccess && (
            <section className="mt-6 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
                <div>
                  <h3 className="flex items-center gap-2 font-semibold text-gray-800">
                    <Users size={18} />
                    Recipient Preview
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Review your Excel data before creating the campaign.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="rounded-lg bg-green-50 px-3 py-2 font-medium text-green-700">
                    Valid: {recipients.length}
                  </span>

                  <span className="rounded-lg bg-red-50 px-3 py-2 font-medium text-red-600">
                    Invalid: {invalidRows.length}
                  </span>
                </div>
              </div>

              {/* VALID RECIPIENTS */}
              <div className="p-5">
                <h4 className="mb-4 text-sm font-semibold text-gray-700">
                  Valid Recipients
                </h4>

                {recipients.length > 0 ? (
                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[500px] text-left text-sm">

                      <thead className="bg-gray-50 text-xs text-gray-500">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Company</th>
                          <th className="px-4 py-3">Email</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recipients.map((recipient, index) => (
                          <tr
                            key={`${recipient.email}-${index}`}
                            className="border-t border-gray-100"
                          >
                            <td className="px-4 py-3 text-gray-400">
                              {index + 1}
                            </td>

                            <td className="px-4 py-3 font-medium text-gray-700">
                              {recipient.name || "-"}
                            </td>

                            <td className="px-4 py-3 text-gray-600">
                              {recipient.company || "-"}
                            </td>

                            <td className="px-4 py-3 text-gray-600">
                              {recipient.email}
                            </td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                ) : (
                  <p className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-700">
                    No valid recipients found.
                  </p>
                )}
              </div>

              {/* INVALID RECIPIENTS */}
              {invalidRows.length > 0 && (
                <div className="border-t border-gray-100 p-5">
                  <h4 className="mb-4 text-sm font-semibold text-red-600">
                    Invalid Rows
                  </h4>

                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[500px] text-left text-sm">

                      <thead className="bg-red-50 text-xs text-red-600">
                        <tr>
                          <th className="px-4 py-3">Excel Row</th>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Email</th>
                          <th className="px-4 py-3">Reason</th>
                        </tr>
                      </thead>

                      <tbody>
                        {invalidRows.map((row, index) => (
                          <tr
                            key={`${row.row}-${index}`}
                            className="border-t border-gray-100"
                          >
                            <td className="px-4 py-3 text-gray-500">
                              {row.row}
                            </td>

                            <td className="px-4 py-3 text-gray-700">
                              {row.name || "-"}
                            </td>

                            <td className="px-4 py-3 text-gray-600">
                              {row.email || "-"}
                            </td>

                            <td className="px-4 py-3 text-red-500">
                              {row.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                </div>
              )}

              {/* PREVIEW FOOTER */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4">
                <p className="text-xs text-gray-500">
                  {recipients.length} valid email addresses ready for review.
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={sending}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                >
                  <RefreshCcw size={14} />
                  Clear Preview
                </button>
              </div>

            </section>
          )}

          {/* CAMPAIGN RESULTS */}
          {campaignResult && (
            <section className="mt-6 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

              <div className="border-b border-gray-100 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-gray-800">
                      <MailCheck size={19} />
                      Campaign Results
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Sending process completed. Check the details below.
                    </p>
                  </div>

                  <span
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      campaignResult.summary.failed === 0
                        ? "bg-green-50 text-green-700"
                        : "bg-yellow-50 text-yellow-700"
                    }`}
                  >
                    {campaignResult.summary.failed === 0
                      ? "Campaign Successful"
                      : "Campaign Partially Successful"}
                  </span>
                </div>
              </div>

              {/* SUMMARY */}
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">

                <div className="rounded-lg bg-gray-50 p-5">
                  <p className="text-sm text-gray-500">
                    Total Recipients
                  </p>

                  <h4 className="mt-2 text-3xl font-bold text-gray-800">
                    {campaignResult.summary.total}
                  </h4>
                </div>

                <div className="rounded-lg bg-green-50 p-5">
                  <p className="text-sm text-green-600">
                    Accepted by Brevo
                  </p>

                  <h4 className="mt-2 text-3xl font-bold text-green-700">
                    {campaignResult.summary.sent}
                  </h4>
                </div>

                <div className="rounded-lg bg-red-50 p-5">
                  <p className="text-sm text-red-600">
                    Failed Requests
                  </p>

                  <h4 className="mt-2 text-3xl font-bold text-red-700">
                    {campaignResult.summary.failed}
                  </h4>
                </div>

              </div>

              {/* SUCCESSFUL EMAILS */}
              {campaignResult.sent?.length > 0 && (
                <div className="border-t border-gray-100 p-5">

                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-green-700">
                    <CheckCircle size={17} />
                    Successfully Submitted
                  </h4>

                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[450px] text-left text-sm">

                      <thead className="bg-green-50 text-xs text-green-700">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">Email</th>
                          <th className="px-4 py-3">Message ID</th>
                        </tr>
                      </thead>

                      <tbody>
                        {campaignResult.sent.map((item, index) => (
                          <tr
                            key={`${item.email}-${index}`}
                            className="border-t border-gray-100"
                          >
                            <td className="px-4 py-3 text-gray-400">
                              {index + 1}
                            </td>

                            <td className="px-4 py-3 text-gray-700">
                              {item.email}
                            </td>

                            <td className="max-w-[220px] truncate px-4 py-3 text-xs text-gray-500">
                              {item.messageId || "Accepted"}
                            </td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                </div>
              )}

              {/* FAILED EMAILS */}
              {campaignResult.failed?.length > 0 && (
                <div className="border-t border-gray-100 p-5">

                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-red-600">
                    <AlertCircle size={17} />
                    Failed Emails
                  </h4>

                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full min-w-[450px] text-left text-sm">

                      <thead className="bg-red-50 text-xs text-red-600">
                        <tr>
                          <th className="px-4 py-3">Email</th>
                          <th className="px-4 py-3">Reason</th>
                        </tr>
                      </thead>

                      <tbody>
                        {campaignResult.failed.map((item, index) => (
                          <tr
                            key={`${item.email}-${index}`}
                            className="border-t border-gray-100"
                          >
                            <td className="px-4 py-3 text-gray-700">
                              {item.email}
                            </td>

                            <td className="px-4 py-3 text-red-500">
                              {item.reason}
                            </td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 bg-gray-50 p-5">
                <p className="text-xs text-gray-500">
                  Accepted means Brevo accepted the sending request. It does not guarantee inbox delivery.
                </p>
              </div>

            </section>
          )}

        </div>
      </main>
    </div>
  );
}
