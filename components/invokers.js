/**
 * Makes dialog `commandfor` buttons work in browsers without invoker commands, by calling the
 * matching dialog method. Browsers with invoker commands skip it.
 */

/**
 * Runs a dialog command for the clicked button.
 * @param {MouseEvent} event
 * @returns {void}
 */
function runDialogCommand(event) {
	if (!(event.target instanceof Element)) return;
	const button = event.target.closest("button[commandfor][command]");
	const dialog = button && document.getElementById(button.getAttribute("commandfor"));
	if (!(dialog instanceof HTMLDialogElement)) return;

	const command = button.getAttribute("command");
	if (command === "show-modal" && !dialog.open) dialog.showModal();
	else if (command === "close") dialog.close();
	else if (command === "request-close") (dialog.requestClose ?? dialog.close).call(dialog);
}

/**
 * Closes a `closedby="any"` dialog on a click on its backdrop, the click lands on the dialog itself.
 * @param {MouseEvent} event
 * @returns {void}
 */
function closeOnBackdrop(event) {
	const dialog = event.target;
	if (!(dialog instanceof HTMLDialogElement) || dialog.getAttribute("closedby") !== "any") return;

	const box = dialog.getBoundingClientRect();
	const inside =
		event.clientX >= box.left &&
		event.clientX <= box.right &&
		event.clientY >= box.top &&
		event.clientY <= box.bottom;
	if (!inside) dialog.close();
}

if (!("command" in HTMLButtonElement.prototype)) {
	document.addEventListener("click", runDialogCommand);
}

if (!("closedBy" in HTMLDialogElement.prototype)) {
	document.addEventListener("click", closeOnBackdrop);
}
