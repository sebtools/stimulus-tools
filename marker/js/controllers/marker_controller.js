class MarkerController extends Stimulus.Controller {

	initialize() {
		
		this.dispatch("initialize");
	}

	connect() {

		this.markWords();
		this._setMutationObserver();

		//Attaching controller to object so we can call methods on it.
		this.element[this.identifier] = this;

		this.dispatch("connected");

	}

	disconnect() {

		// Remove the mutation observer when the controller is disconnected
		if ( this.mutationObserver ) {
			this.mutationObserver.disconnect();
		}
		
		this.dispatch("disconnected", {
			target: this.element,
			words: this.getWordsString()
		});

	}

	addWord(word) {
		const words = this.getWordsArray();
		words.push(word);
		this.setWordsArray(words);
		//this.markWords();
	}

	getWordsArray() {
		const result = this.getWordsString().trim();
		var words = result.split(' ');

		// Remove empty strings from the array
		words = words.filter(word => word.trim() !== '');

		return words;
	}

	getWordsString() {
		const result = this.element.getAttribute("data-marker-words") || " ";
		
		return result;
	}

	markWords() {
		const words = this.getWordsArray();
		let content = this.element.innerHTML;

		if ( words.length == 0 ) {
			return;
		}

		this.busy(true);

		words.forEach(word => {
			const regex = new RegExp(`\\b${word}\\b`, 'gi');
			content = content.replace(regex, `<mark>${word}</mark>`);
		});

		this.element.innerHTML = content;

		this.busy(false);

		this.dispatch("marked", {
			target: this.element,
			words: this.getWordsString()
		});
	}
	
	busy(isBusy) {

		// Add or remove identifier from busywith attribute to indicate that the element is busy with this controller
		if ( isBusy ) {
			this.element.dataset.busywith = (this.element.dataset.busywith || '') + ' ' + this.identifier;
		} else {
			this.element.dataset.busywith = (this.element.dataset.busywith || '').replace(this.identifier, '').trim();
		}

		// Set aria-busy attribute to indicate that the element is doing anything
		this.element.ariaBusy = ( this.element.dataset.busywith.length > 0 );

	}

	setWordsArray(words) {

		this.setWordsString(words.join(' '));
		
	}

	setWordsString(words) {

		this.element.setAttribute("data-marker-words", words);
		
	}

	_setMutationObserver() {

		this.mutationObserver = new MutationObserver(() => {
			this.markWords();
		});
		
		// If the content is changed, we need to re-mark the words
		this.mutationObserver.observe(this.element, { childList: true, subtree: true });

		// If the words are changed, we need to re-mark the words
		this.mutationObserver.observe(this.element, { attributes: true, attributeFilter: ['data-marker-words'] });

	}

}

application.register("marker", MarkerController);