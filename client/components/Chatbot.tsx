import { useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

type Language = "en" | "hi";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const RESPONSES: Record<Language, Record<string, string>> = {
  en: {
    "what is credit where due":
      "Credit Where Due is an AI-powered platform that provides fair and unbiased credit assessment for MSMEs (Micro, Small, and Medium Enterprises). We connect borrowers with lenders using intelligent risk analysis.",
    "how do i sign up":
      "Click on 'Create an Account' or select your role (Borrower, Lender, or Policymaker) to get started. Fill in your email, create a strong password, and verify your account.",
    "what is a credit score":
      "A credit score is a numerical rating (300-900) that represents your creditworthiness. Higher scores indicate lower risk and better loan eligibility. Our AI analyzes multiple factors to calculate your score.",
    "how do i apply for a loan":
      "If you're a Borrower (MSME), sign up and go to your dashboard. Submit your business information, financial data, and required documents. Our AI will assess your application instantly.",
    "what makes a strong password":
      "A strong password should have: at least 8 characters, uppercase letters, lowercase letters, numbers, and special characters. This ensures maximum security for your account.",
    "how can lenders evaluate applications":
      "Lenders can browse MSME applications, view AI-generated credit assessments, compare financial metrics, and make approve/review/decline decisions with full transparency.",
    "what benefits do policymakers get":
      "Policymakers get insights on credit gaps by sector and district, access to aggregated MSME data, and recommendations for targeted loan schemes.",
    "is my data secure":
      "Yes! We use secure authentication and encryption. Your data is never shared without consent. This is a demo application with mock data for demonstration.",
    "how long does assessment take":
      "Our AI generates a complete credit assessment in seconds after you submit your information. You'll get an instant credit score and loan eligibility details.",
    "what documents do i need":
      "As an MSME, you'll need: business registration documents, GST certificate (if applicable), bank statements, and basic financial information. Exact requirements may vary.",
    default:
      "I'm LoanAI, your helpful assistant! I can help you with questions about Credit Where Due. Try asking about sign-up, credit scores, loans, or how to use the platform.",
  },
  hi: {
    "credit where due क्या है":
      "Credit Where Due एक AI-संचालित मंच है जो MSMEs (सूक्ष्म, लघु और मध्यम उद्यम) के लिए निष्पक्ष और निरपेक्ष क्रेडिट मूल्यांकन प्रदान करता है। हम उधारकर्ताओं को लेंडर से जोड़ते हैं।",
    "मैं साइन अप कैसे करूं":
      "'खाता बनाएं' पर क्लिक करें या अपनी भूमिका चुनें (उधारकर्ता, लेंडर, या नीति निर्माता)। अपना ईमेल दर्ज करें, एक मजबूत पासवर्ड बनाएं, और अपना खाता सत्यापित करें।",
    "क्रेडिट स्कोर क्या है":
      "क्रेडिट स्कोर एक संख्यात्मक रेटिंग (300-900) है जो आपकी साख का प्रतिनिधित्व करती है। उच्च स्कोर कम जोखिम और बेहतर ऋण पात्रता दर्शाते हैं।",
    "मैं ऋण के लिए आवेदन कैसे करूं":
      "यदि आप एक उधारकर्ता हैं, साइन अप करें और अपने डैशबोर्ड पर जाएं। अपनी व्यावसायिक जानकारी, वित्तीय डेटा और आवश्यक दस्तावेज जमा करें।",
    "एक मजबूत पासवर्ड क्या बनाता है":
      "एक मजबूत पासवर्ड में होना चाहिए: कम से कम 8 वर्ण, बड़े अक्षर, छोटे अक्षर, संख्याएं और विशेष वर्ण। यह आपके खाते की सुरक्षा सुनिश्चित करता है।",
    "क्या मेरा डेटा सुरक्षित है":
      "हां! हम सुरक्षित प्रमाणीकरण और एन्क्रिप्शन का उपयोग करते हैं। आपका डेटा कभी भी सहमति के बिना साझा नहीं किया जाता। यह एक डेमो एप्लिकेशन है।",
    "मूल्यांकन में कितना समय लगता है":
      "हमारा AI आपकी जानकारी जमा करने के बाद कुछ सेकंड में एक पूर्ण क्रेडिट मूल्यांकन बनाता है। आपको तुरंत क्रेडिट स्कोर मिलेगा।",
    "मुझे कौन से दस्तावेज चाहिए":
      "MSME के रूप में, आपको चाहिए: व्यावसायिक पंजीकरण दस्तावेज, GST प्रमाणपत्र, बैंक विवरण, और बुनियादी वित्तीय जानकारी।",
    default:
      "नमस्ते! मैं LoanAI हूं, आपका सहायक! मैं Credit Where Due के बारे में आपके सवालों में मदद कर सकता हूं। साइन-अप, क्रेडिट स्कोर, या ऋण के बारे में पूछें।",
  },
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "नमस्ते! 👋 Hello! I'm LoanAI. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  const [isLoading, setIsLoading] = useState(false);

  const findResponse = (query: string, lang: Language): string => {
    const normalizedQuery = query.toLowerCase().trim();

    // Direct match
    if (RESPONSES[lang][normalizedQuery]) {
      return RESPONSES[lang][normalizedQuery];
    }

    // Check English responses if in Hindi mode and no match found
    if (lang === "hi") {
      for (const key in RESPONSES["en"]) {
        if (normalizedQuery.includes(key.split(" ")[0])) {
          return RESPONSES["hi"][normalizedQuery] || RESPONSES["hi"]["default"];
        }
      }
    }

    // Keyword matching
    const keywords = {
      en: {
        signup: "how do i sign up",
        credit: "what is a credit score",
        loan: "how do i apply for a loan",
        password: "what makes a strong password",
        lender: "how can lenders evaluate applications",
        security: "is my data secure",
        assessment: "how long does assessment take",
        documents: "what documents do i need",
        policymaker: "what benefits do policymakers get",
        platform: "what is credit where due",
      },
      hi: {
        signup: "मैं साइन अप कैसे करूं",
        credit: "क्रेडिट स्कोर क्या है",
        loan: "मैं ऋण के लिए आवेदन कैसे करूं",
        password: "एक मजबूत पासवर्ड क्या बनाता है",
        security: "क्या मेरा डेटा सुरक्षित है",
        assessment: "मूल्यांकन में कितना समय लगता है",
        documents: "मुझे कौन से दस्तावेज चाहिए",
        platform: "credit where due क्या है",
      },
    };

    for (const [_, keyPhrase] of Object.entries(
      keywords[lang as keyof typeof keywords],
    )) {
      if (normalizedQuery.includes(keyPhrase.split(" ")[0])) {
        return RESPONSES[lang][keyPhrase] || RESPONSES[lang]["default"];
      }
    }

    return RESPONSES[lang]["default"];
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate bot response delay
    setTimeout(() => {
      const botResponse = findResponse(inputValue, language);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 500);
  };

  return (
    <>
      {/* Chatbot Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-110 transition-all flex items-center justify-center z-30"
        title="Chat with LoanAI"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chatbot Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="w-full max-w-md h-96 flex flex-col p-0 gap-0 rounded-lg">
          {/* Header */}
          <DialogHeader className="border-b p-4 space-y-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="text-xl">🤖</div>
                <DialogTitle>LoanAI Assistant</DialogTitle>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                  className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-secondary hover:bg-secondary/80 transition"
                  title="Switch Language"
                >
                  <Globe className="h-3 w-3" />
                  {language === "en" ? "हिंदी" : "English"}
                </button>
              </div>
            </div>
          </DialogHeader>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4 space-y-3 overflow-hidden">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                      message.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-secondary text-secondary-foreground rounded-bl-none"
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-current opacity-60 animate-bounce"></div>
                      <div className="w-2 h-2 rounded-full bg-current opacity-60 animate-bounce delay-100"></div>
                      <div className="w-2 h-2 rounded-full bg-current opacity-60 animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t p-4 flex gap-2">
            <Input
              placeholder={
                language === "en" ? "Ask me anything..." : "कुछ भी पूछें..."
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") handleSendMessage();
              }}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              size="icon"
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
