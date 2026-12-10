import Navbar from "./Navbar";
import { useAdaptive } from "../../adaptive/AdaptiveContext";
import AdaptiveBanners from "../adaptive/AdaptiveBanners";
import IdleSuggestionPopup from "../adaptive/IdleSuggestionPopup";
import AdaptiveLabDrawer from "../adaptive/AdaptiveLabDrawer";
import CommandPaletteModal from "../adaptive/CommandPaletteModal";
import OnboardingModal from "../adaptive/OnboardingModal";
import UndoToast from "../adaptive/UndoToast";

const Layout = ({ children }) => {
	const adaptive = useAdaptive();
	const isAuth = Boolean(adaptive?.authUser);
	const themeClass = isAuth ? adaptive.decisions.themeClass : "spring_sunny";
	const cssVars = isAuth ? adaptive.decisions.palette?.cssVars : undefined;

	return (
		<div className={`min-h-screen ihm-theme-root ${themeClass}`} style={cssVars}>
			<Navbar />
			<main className='max-w-7xl mx-auto px-4 py-6'>
				{isAuth && <AdaptiveBanners />}
				{children}
			</main>
			{isAuth && <AdaptiveLabDrawer />}
			{isAuth && <IdleSuggestionPopup />}
			{isAuth && <CommandPaletteModal />}
			{isAuth && <OnboardingModal />}
			{isAuth && <UndoToast />}
		</div>
	);
};

export default Layout;
