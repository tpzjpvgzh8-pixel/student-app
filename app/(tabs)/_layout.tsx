import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const TABS: { name: string; title: string; icon: MCIcon; activeIcon: MCIcon; color: string }[] = [
  { name: "home",     title: "HOME",    icon: "home-outline",              activeIcon: "home",                   color: C.white  },
  { name: "calendar", title: "LOG",     icon: "calendar-month-outline",    activeIcon: "calendar-month",         color: C.white  },
  { name: "money",    title: "MONEY",   icon: "cash-multiple",             activeIcon: "cash-multiple",          color: C.green  },
  { name: "meals",    title: "MEALS",   icon: "silverware-fork-knife",     activeIcon: "silverware-fork-knife",  color: C.yellow },
  { name: "study",    title: "STUDY",   icon: "book-open-outline",         activeIcon: "book-open-variant",      color: C.cyan   },
  { name: "english",  title: "ENGLISH", icon: "chat-processing-outline",   activeIcon: "chat-processing",        color: C.purple },
  { name: "goals",    title: "GOALS",   icon: "flag-checkered",            activeIcon: "flag-checkered",         color: C.orange },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0C0C0C",
          borderTopColor: "#1E1E1E",
          borderTopWidth: 1,
          height: 82,
          paddingBottom: 18,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 8,
          fontWeight: "700",
          letterSpacing: 0.5,
        },
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: "#3A3A3A",
      }}
    >
      {TABS.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused }) => (
              <MaterialCommunityIcons
                name={focused ? tab.activeIcon : tab.icon}
                size={24}
                color={focused ? tab.color : "#3A3A3A"}
              />
            ),
            tabBarActiveTintColor: tab.color,
          }}
        />
      ))}
    </Tabs>
  );
}
