import { memo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Cctv,
  BarChart2,
  Moon,
  Sun,
  User,
  Settings,
  SlidersHorizontal,
  LogOut,
} from "lucide-react";
import { logout } from "@/features/auth/authApi";
import AlertsBadge from "@/features/alerts/components/AlertsBadge";
import AlertsPanel from "@/features/alerts/components/AlertsPanel";
import { MOCK_ALERTS } from "@/lib/mocks/alerts";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { title: "Live Feed", icon: Cctv, to: "/live" },
  { title: "Reports", icon: BarChart2, to: "/reports" },
  { title: "Config", icon: Settings, to: "/config" },
  { title: "Settings", icon: SlidersHorizontal, to: "/settings" },
];

export const AdminSidebar = memo(() => {
  const { theme, setTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // TODO: replace with real alerts data source
  const [isAlertsPanelOpen, setIsAlertsPanelOpen] = useState(false);
  const [alerts, setAlerts] = useState(MOCK_ALERTS);

  const handleResolve = (id) => {
    setAlerts((current) => current.filter((alert) => alert.id !== id));
  };

  const activeAlertsCount = alerts.filter(
    (alert) => alert.status === "ACTIVE",
  ).length;

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // ignore — proceed to clear local session regardless
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <NavLink to="/dashboard">
                <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <LayoutDashboard className="h-5 w-5" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Restaurant Eye</span>
                  <span className="truncate text-xs">Admin Panel</span>
                </div>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.to}
                      tooltip={item.title}
                    >
                      <NavLink to={item.to}>
                        <Icon />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <AlertsBadge
                count={activeAlertsCount}
                onClick={() => setIsAlertsPanelOpen(true)}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <AlertsPanel
        alerts={alerts}
        isOpen={isAlertsPanelOpen}
        onOpenChange={setIsAlertsPanelOpen}
        onResolve={handleResolve}
      />

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <NavLink to="/profile">
                <User />
                <span>Admin Profile</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout}>
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
});
AdminSidebar.displayName = "AdminSidebar";
