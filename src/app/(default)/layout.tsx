import Link from "next/link";
import { FaUsers } from "react-icons/fa"
import { MdOutlineEventNote } from "react-icons/md";
import { IoTicketSharp } from "react-icons/io5";
import { MdAnalytics } from "react-icons/md";
import { BiLogOut } from "react-icons/bi";
import { RiChatVoiceAiFill } from "react-icons/ri";
export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const mainNavigation = [
    { name: 'Events', href: '/events', icon: <MdOutlineEventNote /> },
    { name: 'Tickets', href: '/tickets', icon: <IoTicketSharp /> },
    { name: 'Users', href: '/users', icon: <FaUsers /> },
    { name: 'Analytics', href: '/analytics', icon: <MdAnalytics /> },
    { name: 'Chat AI', href: '/chat-ai', icon: <RiChatVoiceAiFill /> },
    { name: "Logout", href: '/login', icon: <BiLogOut/>}
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <nav className="bg-white border-r border-gray-200 shadow-sm w-64 shrink-0">
        <ul className="py-4">
          {mainNavigation.map((item) => (
            <li key={item.href}>
              <Link 
                href={item.href}
                className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
              >
                {item.icon && <span className="text-base">{item.icon}</span>}
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
            
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
