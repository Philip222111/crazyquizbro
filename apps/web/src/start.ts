import "./style.css";
import "./design-system/tokens.css";
import "./design-system/components.css";
import "./app/navigation.css";
import "./design-system/motion.css";

// On the landing page, request its feature modules alongside the application shell.
if (location.pathname === "/") {
  void import("./dashboard/DashboardPage").catch(() => {
    // The router handles a failed route import and displays its error boundary.
  });
}
void import("./main");
