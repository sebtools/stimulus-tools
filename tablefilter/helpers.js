document.addEventListener('DOMContentLoaded', function() {
	const host = document.getElementById('tablefilter-demo');
	const select = document.getElementById('row-select');
	const result = document.getElementById('result');
	const btnShow = document.getElementById('btn-show');
	const btnHide = document.getElementById('btn-hide');
	const btnClear = document.getElementById('btn-clear');

	function getController() {
		return host ? host.tablefilter : null;
	}

	function getSelectedRow() {
		if ( !host || !select ) {
			return null;
		}

		return host.querySelector('tbody tr[data-row="' + select.value + '"]');
	}

	function refreshStateCells() {
		if ( !host ) {
			return;
		}

		host.querySelectorAll('tbody tr').forEach(function(row) {
			const cell = row.querySelector('.state-cell');
			if ( !cell ) {
				return;
			}

			const value = row.getAttribute('data-tablefilter-show');
			cell.textContent = value ? value : '(none)';
		});
	}

	function runHelper(actionName) {
		const controller = getController();
		const row = getSelectedRow();

		if ( !controller || !row ) {
			if ( result ) {
				result.textContent = 'Unable to find tablefilter controller or selected row.';
			}
			return;
		}

		let response = null;
		if ( actionName === 'show' ) {
			response = controller.showRow(row);
		} else if ( actionName === 'hide' ) {
			response = controller.hideRow(row);
		} else {
			response = controller.clearRowShowState(row);
		}

		controller.filter();
		refreshStateCells();

		if ( result ) {
			const rowNum = row.getAttribute('data-row');
			result.textContent = actionName + ' on row ' + rowNum + ': changed=' + response.changed + ', reason=' + response.reason;
		}
	}

	if ( btnShow ) {
		btnShow.addEventListener('click', function() {
			runHelper('show');
		});
	}

	if ( btnHide ) {
		btnHide.addEventListener('click', function() {
			runHelper('hide');
		});
	}

	if ( btnClear ) {
		btnClear.addEventListener('click', function() {
			runHelper('clear');
		});
	}

	refreshStateCells();
});
