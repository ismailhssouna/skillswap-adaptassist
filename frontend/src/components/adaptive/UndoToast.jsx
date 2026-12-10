import { useAdaptive } from "../../adaptive/AdaptiveContext";

const UndoToast = () => {
	const { undoToast, handleUndo, labOpen } = useAdaptive();
	if (!undoToast.visible) return null;

	return (
		<div
			role='status'
			className={`fixed ${labOpen ? "top-20 right-5" : "bottom-5 right-5"} z-50 bg-slate-900 text-white border border-sky-400 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-4 max-w-md`}
		>
			<div>
				<div className='text-sm font-semibold'>{undoToast.message}</div>
				<div className='text-xs text-sky-300'>Réversible pendant encore {undoToast.remaining} s</div>
			</div>
			<button type='button' className='btn btn-xs btn-primary' onClick={handleUndo}>
				Annuler
			</button>
		</div>
	);
};

export default UndoToast;
