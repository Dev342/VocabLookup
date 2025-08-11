/******/ (function() { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/entry/background/storage.js":
/*!*****************************************!*\
  !*** ./src/entry/background/storage.js ***!
  \*****************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   deleteNoteData: function() { return /* binding */ deleteNoteData; },
/* harmony export */   getStorage: function() { return /* binding */ getStorage; },
/* harmony export */   saveNoteData: function() { return /* binding */ saveNoteData; }
/* harmony export */ });
function getStorage(key) {
  return new Promise(resolve => {
    // main key
    const storageKey = "STORAGE";
    // get
    chrome.storage.local.get([storageKey], result => {
      // response
      let response = null;
      if (result[storageKey] && result[storageKey][key]) {
        response = result[storageKey][key];
      }
      resolve(response);
    });
  });
}
function saveNoteData(key, value) {
  return new Promise(resolve => {
    const storageKey = "STORAGE";
    chrome.storage.local.get([storageKey], result => {
      // main storage
      let storage = {};
      if (result[storageKey]) {
        storage = result[storageKey];
      }
      // definition data
      let noteData = {};
      if (storage["noteData"]) {
        noteData = storage["noteData"];
      }
      noteData[key] = value;
      storage["noteData"] = noteData;
      // set data
      let setData = {};
      setData[storageKey] = storage;
      chrome.storage.local.set(setData, () => {
        resolve();
      });
    });
  });
}
function deleteNoteData(key) {
  return new Promise(resolve => {
    const storageKey = "STORAGE";
    chrome.storage.local.get([storageKey], result => {
      // main storage
      let storage = {};
      if (result[storageKey]) {
        storage = result[storageKey];
      }
      // definition data
      let noteData = {};
      if (storage["noteData"]) {
        noteData = storage["noteData"];
      }
      // delete
      if (noteData[key]) {
        delete noteData[key];
      }
      storage["noteData"] = noteData;
      // set data
      let setData = {};
      setData[storageKey] = storage;
      chrome.storage.local.set(setData, () => {
        resolve();
      });
    });
  });
}

/***/ }),

/***/ "./src/entry/content/chat-gpt/connect.js":
/*!***********************************************!*\
  !*** ./src/entry/content/chat-gpt/connect.js ***!
  \***********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   connectToBackground: function() { return /* binding */ connectToBackground; }
/* harmony export */ });
/* harmony import */ var _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/chatgpt-box/main */ "./src/entry/content/chatgpt-box/main.js");
/* harmony import */ var _entry_content_chat_gpt_show_box__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/entry/content/chat-gpt/show-box */ "./src/entry/content/chat-gpt/show-box.js");


let accessToken = null;
let conversationId = null;
let parentMessageId = null;
function connectToBackground() {
  // show & hide
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.show();
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideError();
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showLoader();
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideNotice();
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideTryAgainBtn();
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideContent();
  // create port
  const port = chrome.runtime.connect({
    name: "chat-gpt"
  });
  // on message
  port.onMessage.addListener(function (msg) {
    if (msg.type === "get-access-token") {
      // check access token
      if (!msg.data.accessToken) {
        accessToken = null;
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideLoader();
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showNotice();
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showTryAgainBtn();
        port.disconnect();
        return;
      }
      // get conversation
      accessToken = msg.data.accessToken;
      getConversation(port);
    }
    // conversation connection
    if (msg.type === "conversation") {
      // check error
      if (msg.error) {
        console.log(msg.error);
        // clear access token
        accessToken = null;
        // hide & show
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideLoader();
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showTryAgainBtn();
        // show error message
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showError(msg.error);
        return;
      }
      // check done
      if (msg.done) {
        _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideLoader();
        port.disconnect();
        return;
      }
      // check text
      if (!msg.text) {
        return;
      }
      // hide loader & set content
      _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hideLoader();
      _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.showContent();
      _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.contentEl.textContent = msg.text;
      // set conversationId & parentMessageId
      if (conversationId !== msg.conversationId) {
        conversationId = msg.conversationId;
      }
      if (parentMessageId !== msg.id) {
        parentMessageId = msg.id;
      }
    }
  });
  // get access token
  if (!accessToken) {
    port.postMessage({
      type: "get-access-token"
    });
    return;
  }
  getConversation(port);
}
function getConversation(port) {
  port.postMessage({
    typeId: _entry_content_chat_gpt_show_box__WEBPACK_IMPORTED_MODULE_1__.typeId,
    type: "conversation",
    accessToken: accessToken,
    conversationId: conversationId,
    parentMessageId: parentMessageId,
    message: _entry_content_chat_gpt_show_box__WEBPACK_IMPORTED_MODULE_1__.selectionText
  });
}

/***/ }),

/***/ "./src/entry/content/chat-gpt/show-box.js":
/*!************************************************!*\
  !*** ./src/entry/content/chat-gpt/show-box.js ***!
  \************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   selectionText: function() { return /* binding */ selectionText; },
/* harmony export */   showBox: function() { return /* binding */ showBox; },
/* harmony export */   typeId: function() { return /* binding */ typeId; }
/* harmony export */ });
/* harmony import */ var _entry_content_chat_gpt_connect__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/chat-gpt/connect */ "./src/entry/content/chat-gpt/connect.js");

let selectionText = null;
let typeId = null;
function showBox(data, dataTypeId) {
  console.log("data", data, dataTypeId);
  typeId = dataTypeId;
  selectionText = data.selectionText;
  // connect
  (0,_entry_content_chat_gpt_connect__WEBPACK_IMPORTED_MODULE_0__.connectToBackground)();
}

/***/ }),

/***/ "./src/entry/content/chatgpt-box/events.js":
/*!*************************************************!*\
  !*** ./src/entry/content/chatgpt-box/events.js ***!
  \*************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   setChatGptBoxEvents: function() { return /* binding */ setChatGptBoxEvents; }
/* harmony export */ });
/* harmony import */ var _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/chatgpt-box/main */ "./src/entry/content/chatgpt-box/main.js");
/* harmony import */ var _entry_content_chat_gpt_connect__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/entry/content/chat-gpt/connect */ "./src/entry/content/chat-gpt/connect.js");


function setChatGptBoxEvents() {
  // close
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.closeEl.addEventListener("click", () => {
    _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.hide();
  });
  // try again
  _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_0__.chatGptBox.tryAgainBtn.addEventListener("click", () => {
    (0,_entry_content_chat_gpt_connect__WEBPACK_IMPORTED_MODULE_1__.connectToBackground)();
  });
}

/***/ }),

/***/ "./src/entry/content/chatgpt-box/main.js":
/*!***********************************************!*\
  !*** ./src/entry/content/chatgpt-box/main.js ***!
  \***********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   chatGptBox: function() { return /* binding */ chatGptBox; },
/* harmony export */   createChatGptBoxHtml: function() { return /* binding */ createChatGptBoxHtml; }
/* harmony export */ });
/* harmony import */ var _entry_content_chatgpt_box_events__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/chatgpt-box/events */ "./src/entry/content/chatgpt-box/events.js");

let chatGptBox = {
  id: "vl-main",
  className: "vl-gpt-main",
  hideClass: "vl-hide"
};
async function createChatGptBoxHtml() {
  const html = await getChatGptBoxHtml();
  // Container
  const main = document.createElement("div");
  main.id = chatGptBox.id;
  // main.className = [chatGptBox.className].join(" ");
  main.className = [chatGptBox.className, chatGptBox.hideClass].join(" ");
  main.innerHTML = html.toString();
  document.body.appendChild(main);
  // set box html element
  setChatGptBoxElement(main);
  // set functions
  setChatGptBoxFn();
  // set events
  (0,_entry_content_chatgpt_box_events__WEBPACK_IMPORTED_MODULE_0__.setChatGptBoxEvents)();
}
function getChatGptBoxHtml() {
  return new Promise(resolve => {
    fetch(chrome.runtime.getURL("html/chat-gpt-box.html"), {
      method: "GET"
    }).then(function (response) {
      return response.text();
    }).then(function (data) {
      resolve(data);
    }).catch(function (e) {
      console.log(e);
    });
  });
}
function setChatGptBoxElement(main) {
  chatGptBox.main = main;
  chatGptBox.closeEl = main.querySelector(".vl-close");
  chatGptBox.errorEl = main.querySelector(".error-container");
  chatGptBox.notice = main.querySelector(".notice-container");
  chatGptBox.loader = main.querySelector(".loader-container");
  chatGptBox.tryAgainBtn = main.querySelector(".try-again");
  chatGptBox.contentEl = main.querySelector(".chat-content");
}
function setChatGptBoxFn() {
  chatGptBox.show = function () {
    chatGptBox.main.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hide = function () {
    chatGptBox.main.classList.add(chatGptBox.hideClass);
  };
  // show & hide
  chatGptBox.showError = function (error) {
    chatGptBox.errorEl.textContent = error;
    chatGptBox.errorEl.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hideError = function () {
    chatGptBox.errorEl.classList.add(chatGptBox.hideClass);
  };
  chatGptBox.showNotice = function () {
    chatGptBox.notice.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hideNotice = function () {
    chatGptBox.notice.classList.add(chatGptBox.hideClass);
  };
  chatGptBox.showLoader = function () {
    chatGptBox.loader.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hideLoader = function () {
    chatGptBox.loader.classList.add(chatGptBox.hideClass);
  };
  chatGptBox.showTryAgainBtn = function () {
    chatGptBox.tryAgainBtn.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hideTryAgainBtn = function () {
    chatGptBox.tryAgainBtn.classList.add(chatGptBox.hideClass);
  };
  chatGptBox.showContent = function () {
    chatGptBox.contentEl.classList.remove(chatGptBox.hideClass);
  };
  chatGptBox.hideContent = function () {
    chatGptBox.contentEl.classList.add(chatGptBox.hideClass);
  };
}

/***/ }),

/***/ "./src/entry/content/highlight/highlight.js":
/*!**************************************************!*\
  !*** ./src/entry/content/highlight/highlight.js ***!
  \**************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   highlightSelectionText: function() { return /* binding */ highlightSelectionText; },
/* harmony export */   highlightShortcut: function() { return /* binding */ highlightShortcut; }
/* harmony export */ });
const highlightClass = "vl-highlight";
function highlightSelectionText() {
  // selection
  const selection = window.getSelection();
  const selectedText = selection.toString();
  // check selection
  if (!selectedText) {
    return;
  }
  // un highlight
  let unHighlight = null;
  // range
  const range = selection.getRangeAt(0);
  // bounding
  const rB = range.getBoundingClientRect();
  // highlights
  const highlights = document.querySelectorAll(`.${highlightClass}`);
  for (let i = 0; i < highlights.length; i++) {
    const hB = highlights[i].getBoundingClientRect();
    if (rB.top === hB.top && rB.left === hB.left && rB.right === hB.right && rB.bottom === hB.bottom) {
      unHighlight = highlights[i];
      break;
    }
  }
  // un highlight
  if (unHighlight) {
    unHighlight.classList.remove(highlightClass);
    const child = unHighlight.querySelectorAll(`.${highlightClass}`);
    child.forEach(item => {
      item.classList.remove(highlightClass);
    });
    return;
  }
  // create span element
  const spanElement = document.createElement("span");
  spanElement.className = highlightClass;
  // Copy the CSS properties of the highlighted text into the span
  const clonedRange = range.cloneContents();
  spanElement.appendChild(clonedRange);
  // check highlighted
  // if (range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE) {
  //   // clone
  //   const cloneContents = range.cloneContents();
  //   const highlighted = cloneContents.querySelector(`.${highlightClass}`);
  //   // check highlighted
  //   if (highlighted) {
  //     const textContent = highlighted.textContent;
  //     // check selected text
  //     if (textContent === selectedText) {
  //       // remove highlighted
  //       // const textNode = document.createTextNode(cloneContents.textContent);
  //       // range.deleteContents();
  //       // range.insertNode(textNode);
  //       return;
  //     }
  //   }
  // }
  // deleteContents & insertNode
  range.deleteContents();
  range.insertNode(spanElement);
  // remove blackening after applying
  // selection.removeAllRanges();
}

function highlightShortcut() {
  document.body.addEventListener("keyup", function (evt) {
    if (evt.key !== "h") {
      return;
    }
    highlightSelectionText();
  });
}

// function contains(selector, text) {
//   const elements = document.querySelectorAll(selector);
//   return [].filter.call(elements, function (element) {
//     return RegExp(text).test(element.textContent);
//   });
// }

/***/ }),

/***/ "./src/entry/content/note-box/events.js":
/*!**********************************************!*\
  !*** ./src/entry/content/note-box/events.js ***!
  \**********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   setBoxHtmlEvents: function() { return /* binding */ setBoxHtmlEvents; }
/* harmony export */ });
/* harmony import */ var _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/note-box/main */ "./src/entry/content/note-box/main.js");
/* harmony import */ var _entry_background_storage__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/entry/background/storage */ "./src/entry/background/storage.js");
/* harmony import */ var _entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/entry/content/note/note-highlight */ "./src/entry/content/note/note-highlight.js");



function setBoxHtmlEvents() {
  // close
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.closeEl.addEventListener("click", () => {
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hide();
  });
  // save
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.saveEl.addEventListener("click", async () => {
    const title = _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.titleEl.textContent.trim();
    const input = _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.inputEl.value.trim();
    if (!input) {
      alert("Notes cannot be left blank!");
      return;
    }
    // save to storage
    await (0,_entry_background_storage__WEBPACK_IMPORTED_MODULE_1__.saveNoteData)(title.toLowerCase(), input);
    // hide
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideInput();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideDeleteBtn();
    // message
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.setMessage("Notes saved successfully!");
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showMessage();
    // hide buttons
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideSaveBtn();
    setTimeout(() => {
      _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hide();
      (0,_entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_2__.refreshHighlightNotes)();
    }, 1200);
  });
  // edit
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.editEl.addEventListener("click", () => {
    // hide
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideContent();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideEditBtn();
    // show
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showInput();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showSaveBtn();
    // input value
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.inputEl.value = _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.contentEl.textContent;
  });
  // delete
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.deleteEl.addEventListener("click", async () => {
    const title = _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.titleEl.textContent.trim();
    // save to storage
    await (0,_entry_background_storage__WEBPACK_IMPORTED_MODULE_1__.deleteNoteData)(title.toLowerCase());
    // hide
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideSaveBtn();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideEditBtn();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideDeleteBtn();
    // message
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.setMessage("Note removed!");
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showMessage();
    // hide buttons
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideSaveBtn();
    setTimeout(() => {
      _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hide();
      (0,_entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_2__.refreshHighlightNotes)();
    }, 1200);
  });
}

/***/ }),

/***/ "./src/entry/content/note-box/main.js":
/*!********************************************!*\
  !*** ./src/entry/content/note-box/main.js ***!
  \********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   boxHtml: function() { return /* binding */ boxHtml; },
/* harmony export */   createNoteBoxHtml: function() { return /* binding */ createNoteBoxHtml; },
/* harmony export */   setBoxHtmlPosition: function() { return /* binding */ setBoxHtmlPosition; }
/* harmony export */ });
/* harmony import */ var _entry_content_note_box_events__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/note-box/events */ "./src/entry/content/note-box/events.js");

let boxHtml = {
  id: "vl-main",
  width: 300,
  hideClass: "vl-hide"
};
async function createNoteBoxHtml() {
  const html = await getBoxHtml();
  // Container
  const main = document.createElement("div");
  main.id = boxHtml.id;
  main.className = boxHtml.hideClass;
  main.innerHTML = html.toString();
  document.body.appendChild(main);
  // set box html element
  setBoxHtmlElement(main);
  // set functions
  setShowBoxHtmlFn();
  // set events
  (0,_entry_content_note_box_events__WEBPACK_IMPORTED_MODULE_0__.setBoxHtmlEvents)();
}
function getBoxHtml() {
  return new Promise(resolve => {
    fetch(chrome.runtime.getURL("html/note-box.html"), {
      method: "GET"
    }).then(function (response) {
      return response.text();
    }).then(function (data) {
      resolve(data);
    }).catch(function (e) {
      console.log(e);
    });
  });
}
function setBoxHtmlElement(main) {
  boxHtml.main = main;
  boxHtml.height = boxHtml.main.offsetHeight;
  boxHtml.titleEl = main.querySelector(".vl-title");
  boxHtml.messageEl = main.querySelector(".vl-message");
  boxHtml.inputEl = main.querySelector(".vl-input");
  boxHtml.contentEl = main.querySelector(".vl-content");
  boxHtml.closeEl = main.querySelector(".vl-close");
  boxHtml.saveEl = main.querySelector(".vl-save");
  boxHtml.editEl = main.querySelector(".vl-edit");
  boxHtml.deleteEl = main.querySelector(".vl-delete");
}
function setBoxHtmlPosition(style) {
  boxHtml.main.setAttribute("style", style);
}
function setShowBoxHtmlFn() {
  boxHtml.show = function () {
    boxHtml.main.classList.remove(boxHtml.hideClass);
    boxHtml.headerRefresh();
    if (!boxHtml.inputEl.classList.contains(boxHtml.hideClass)) {
      setTimeout(() => {
        boxHtml.inputEl.focus();
      }, 100);
    }
  };
  boxHtml.hide = function () {
    boxHtml.main.classList.add(boxHtml.hideClass);
  };
  boxHtml.headerRefresh = function () {
    boxHtml.height = boxHtml.main.offsetHeight;
  };
  // set
  boxHtml.setTitle = function (title) {
    boxHtml.titleEl.textContent = title;
  };
  boxHtml.setMessage = function (text) {
    boxHtml.messageEl.textContent = text;
  };
  boxHtml.setContent = function (text) {
    boxHtml.contentEl.textContent = text;
  };
  // show & hide
  boxHtml.showMessage = function () {
    boxHtml.messageEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideMessage = function () {
    boxHtml.messageEl.classList.add(boxHtml.hideClass);
  };
  boxHtml.showInput = function () {
    boxHtml.inputEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideInput = function () {
    boxHtml.inputEl.classList.add(boxHtml.hideClass);
  };
  boxHtml.showContent = function () {
    boxHtml.contentEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideContent = function () {
    boxHtml.contentEl.classList.add(boxHtml.hideClass);
  };
  boxHtml.showSaveBtn = function () {
    boxHtml.saveEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideSaveBtn = function () {
    boxHtml.saveEl.classList.add(boxHtml.hideClass);
  };
  boxHtml.showEditBtn = function () {
    boxHtml.editEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideEditBtn = function () {
    boxHtml.editEl.classList.add(boxHtml.hideClass);
  };
  boxHtml.showDeleteBtn = function () {
    boxHtml.deleteEl.classList.remove(boxHtml.hideClass);
  };
  boxHtml.hideDeleteBtn = function () {
    boxHtml.deleteEl.classList.add(boxHtml.hideClass);
  };
}

/***/ }),

/***/ "./src/entry/content/note/note-data.js":
/*!*********************************************!*\
  !*** ./src/entry/content/note/note-data.js ***!
  \*********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   noteProgress: function() { return /* binding */ noteProgress; }
/* harmony export */ });
/* harmony import */ var _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/note-box/main */ "./src/entry/content/note-box/main.js");

function noteProgress(data) {
  // reset
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideMessage();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideInput();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideContent();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideSaveBtn();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideEditBtn();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.hideDeleteBtn();
  // set title
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.setTitle(data.selectionText);
  // definition not found -> create a new definition
  if (!data.note) {
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.inputEl.value = null;
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showInput();
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showSaveBtn();
    return;
  }
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.setContent(data.note);
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showContent();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showEditBtn();
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.boxHtml.showDeleteBtn();
}

/***/ }),

/***/ "./src/entry/content/note/note-highlight.js":
/*!**************************************************!*\
  !*** ./src/entry/content/note/note-highlight.js ***!
  \**************************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   noteHighlightObserver: function() { return /* binding */ noteHighlightObserver; },
/* harmony export */   noteHighlightProgress: function() { return /* binding */ noteHighlightProgress; },
/* harmony export */   refreshHighlightNotes: function() { return /* binding */ refreshHighlightNotes; }
/* harmony export */ });
const highlightClass = "vl-note-highlight";
async function noteHighlightProgress() {
  const notes = await getNoteStorage();
  console.log(notes);
  nodeReplace(document.body, notes);
}
function getNoteStorage() {
  return new Promise(resolve => {
    const storageKey = "STORAGE";
    chrome.storage.local.get([storageKey], function (result) {
      let noteData = {};
      if (result[storageKey] && result[storageKey]["noteData"]) {
        noteData = result[storageKey]["noteData"];
      }
      resolve(noteData);
    });
  });
}
function nodeReplace(element, notes) {
  const noteKey = Object.keys(notes);
  if (!noteKey.length) {
    return;
  }
  // Check element node or text node has search string, case-insensitive (i)
  const searchPattern = new RegExp(noteKey.join("|"), "mi");
  // Match only word boundary, case-insensitive (i) (book, books, ebook => match only book)
  const matchPattern = new RegExp(`\\b${noteKey.join("\\b|\\b")}\\b`, "gmi");
  // Ignore
  const exclude = ["NOSCRIPT", "SCRIPT"];
  for (let node of element.childNodes) {
    switch (node.nodeType) {
      case Node.ELEMENT_NODE:
        // check exclude
        if (exclude.includes(node.nodeName)) {
          break;
        }
        // Check has searchPattern
        if (!searchPattern.test(node.textContent)) {
          break;
        }
        nodeReplace(node, notes);
        break;
      case Node.TEXT_NODE:
        // Check has searchPattern
        if (!searchPattern.test(node.textContent)) {
          break;
        }
        replaceProgress(node, matchPattern);
        break;
      case Node.DOCUMENT_NODE:
        nodeReplace(node, notes);
    }
  }
}
function replaceProgress(node, matchPattern) {
  const parent = node.parentNode;
  // check parent
  if (parent.classList.contains(highlightClass)) {
    return;
  }
  // Replace temp
  const strTemp = "{{TEMP_";
  const strTempEnd = "}}";
  // match
  let match = node.textContent.match(matchPattern);
  // Check has match
  if (!match) {
    return;
  }
  // Unique match
  match = match.filter((value, index, self) => {
    return self.indexOf(value) === index;
  });
  // check match length
  if (!match.length) {
    return;
  }
  // Content origin
  let content = node.textContent;
  // Content temp (multiple text matches in string)
  for (let i = 0; i < match.length; i++) {
    const regex = new RegExp(`\\b${match[i]}\\b`, "gm");
    const replaceTemp = `${strTemp}${i}${strTempEnd}`;
    content = content.replace(regex, replaceTemp);
  }
  // Content replace
  for (let i = 0; i < match.length; i++) {
    const replaceTemp = `${strTemp}${i}${strTempEnd}`;
    const regex = new RegExp(replaceTemp, "gm");
    const highlight = `<span class="${highlightClass}">${match[i]}</span>`;
    // Content with tooltip
    content = content.replace(regex, highlight);
  }
  // Replace
  const replacement = document.createElement("span");
  replacement.innerHTML = content;
  node.replaceWith(replacement);
  // add event handlers
  highlightEvent(replacement);
}
async function refreshHighlightNotes() {
  await cleanNotes();
  await noteHighlightProgress();
}
async function cleanNotes() {
  // get notes
  let notes;
  notes = await getNoteStorage();
  // note keys & search pattern
  const noteKeys = Object.keys(notes);
  let searchPattern = null;
  if (noteKeys.length) {
    searchPattern = new RegExp(noteKeys.join("|"), "mi");
  }
  const highlights = document.querySelectorAll(`.${highlightClass}`);
  highlights.forEach(item => {
    if (searchPattern && searchPattern.test(item.textContent)) {
      return;
    }
    const childElement = item.innerHTML;
    item.replaceWith(childElement);
  });
}
function highlightEvent(replacement) {
  const highlights = replacement.querySelectorAll(`.${highlightClass}`);
  highlights.forEach(item => {
    item.addEventListener("click", function () {
      // create selection
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(this);
      if (!selection.toString()) {
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        selection.removeAllRanges();
      }
      // find note
      chrome.runtime.sendMessage({
        type: "find-note",
        text: this.textContent.trim()
      }, () => {
        if (chrome.runtime.lastError) {
          return;
        }
        console.log(chrome.runtime.lastError);
      });
    });
  });
}
function noteHighlightObserver() {
  let changed = false;
  setInterval(() => {
    if (!changed) {
      return;
    }
    changed = false;
    noteHighlightProgress().then();
  }, 5000);
  const observer = new MutationObserver(() => {
    changed = true;
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

/***/ }),

/***/ "./src/entry/content/note/show-note.js":
/*!*********************************************!*\
  !*** ./src/entry/content/note/show-note.js ***!
  \*********************************************/
/***/ (function(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   showNote: function() { return /* binding */ showNote; }
/* harmony export */ });
/* harmony import */ var core_js_modules_es_array_push_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! core-js/modules/es.array.push.js */ "./node_modules/core-js/modules/es.array.push.js");
/* harmony import */ var core_js_modules_es_array_push_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(core_js_modules_es_array_push_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/entry/content/note-box/main */ "./src/entry/content/note-box/main.js");
/* harmony import */ var _entry_content_note_note_data__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/entry/content/note/note-data */ "./src/entry/content/note/note-data.js");



function showNote(data) {
  console.log("data", data);
  // not support with text long
  if (data.isLongText) {
    _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.boxHtml.hide();
    return;
  }
  // selection
  const selection = window.getSelection();
  // check selection
  if (selection.rangeCount <= 0) {
    return;
  }
  // range & rect
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  console.log("react", rect);
  // definition data progress
  (0,_entry_content_note_note_data__WEBPACK_IMPORTED_MODULE_2__.noteProgress)(data);
  // show
  _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.boxHtml.show();
  // position
  const position = getBoxHtmlPosition(rect);
  console.log("position", position);
  // style
  const style = getBoxHtmlStyle(position);
  // set position
  (0,_entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.setBoxHtmlPosition)(style);
}
function getBoxHtmlPosition(rect) {
  // window height
  const windowHeight = window.innerHeight;
  // document width
  const documentWidth = document.body.clientWidth;
  // scroll
  // noinspection All
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  // noinspection All
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
  // center of selection
  const center = rect.left + scrollLeft + rect.width / 2;
  // top & bottom
  const marginTop = 5;
  const marginBottom = 5;
  let top = Math.round(rect.top + scrollTop + rect.height + marginTop);
  if (rect.top > windowHeight / 2) {
    top = Math.round(top - marginTop - _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.boxHtml.height - rect.height - marginBottom);
  }
  // left & right
  let left = Math.round(center + scrollLeft - _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.boxHtml.width / 2);
  let right = null;
  // check left position
  if (left < 5) {
    left = 5;
  }
  if (left > documentWidth / 2) {
    right = Math.round(documentWidth - (center + scrollLeft) - _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_1__.boxHtml.width / 2);
    left = null;
  }
  // check right position
  if (right && right < 5) {
    right = 5;
  }
  // return
  return {
    top,
    left,
    right
  };
}
function getBoxHtmlStyle(position) {
  const styleArr = [];
  for (let i in position) {
    if (!position[i]) {
      styleArr.push(`${i}:auto;`);
      continue;
    }
    styleArr.push(`${i}:${position[i]}px;`);
  }
  console.log("styleArr", styleArr);
  return styleArr.join("");
}

/***/ }),

/***/ "./node_modules/core-js/internals/a-callable.js":
/*!******************************************************!*\
  !*** ./node_modules/core-js/internals/a-callable.js ***!
  \******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var tryToString = __webpack_require__(/*! ../internals/try-to-string */ "./node_modules/core-js/internals/try-to-string.js");

var $TypeError = TypeError;

// `Assert: IsCallable(argument) is true`
module.exports = function (argument) {
  if (isCallable(argument)) return argument;
  throw $TypeError(tryToString(argument) + ' is not a function');
};


/***/ }),

/***/ "./node_modules/core-js/internals/an-object.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/an-object.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var isObject = __webpack_require__(/*! ../internals/is-object */ "./node_modules/core-js/internals/is-object.js");

var $String = String;
var $TypeError = TypeError;

// `Assert: Type(argument) is Object`
module.exports = function (argument) {
  if (isObject(argument)) return argument;
  throw $TypeError($String(argument) + ' is not an object');
};


/***/ }),

/***/ "./node_modules/core-js/internals/array-includes.js":
/*!**********************************************************!*\
  !*** ./node_modules/core-js/internals/array-includes.js ***!
  \**********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var toIndexedObject = __webpack_require__(/*! ../internals/to-indexed-object */ "./node_modules/core-js/internals/to-indexed-object.js");
var toAbsoluteIndex = __webpack_require__(/*! ../internals/to-absolute-index */ "./node_modules/core-js/internals/to-absolute-index.js");
var lengthOfArrayLike = __webpack_require__(/*! ../internals/length-of-array-like */ "./node_modules/core-js/internals/length-of-array-like.js");

// `Array.prototype.{ indexOf, includes }` methods implementation
var createMethod = function (IS_INCLUDES) {
  return function ($this, el, fromIndex) {
    var O = toIndexedObject($this);
    var length = lengthOfArrayLike(O);
    var index = toAbsoluteIndex(fromIndex, length);
    var value;
    // Array#includes uses SameValueZero equality algorithm
    // eslint-disable-next-line no-self-compare -- NaN check
    if (IS_INCLUDES && el != el) while (length > index) {
      value = O[index++];
      // eslint-disable-next-line no-self-compare -- NaN check
      if (value != value) return true;
    // Array#indexOf ignores holes, Array#includes - not
    } else for (;length > index; index++) {
      if ((IS_INCLUDES || index in O) && O[index] === el) return IS_INCLUDES || index || 0;
    } return !IS_INCLUDES && -1;
  };
};

module.exports = {
  // `Array.prototype.includes` method
  // https://tc39.es/ecma262/#sec-array.prototype.includes
  includes: createMethod(true),
  // `Array.prototype.indexOf` method
  // https://tc39.es/ecma262/#sec-array.prototype.indexof
  indexOf: createMethod(false)
};


/***/ }),

/***/ "./node_modules/core-js/internals/array-set-length.js":
/*!************************************************************!*\
  !*** ./node_modules/core-js/internals/array-set-length.js ***!
  \************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var isArray = __webpack_require__(/*! ../internals/is-array */ "./node_modules/core-js/internals/is-array.js");

var $TypeError = TypeError;
// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

// Safari < 13 does not throw an error in this case
var SILENT_ON_NON_WRITABLE_LENGTH_SET = DESCRIPTORS && !function () {
  // makes no sense without proper strict mode support
  if (this !== undefined) return true;
  try {
    // eslint-disable-next-line es/no-object-defineproperty -- safe
    Object.defineProperty([], 'length', { writable: false }).length = 1;
  } catch (error) {
    return error instanceof TypeError;
  }
}();

module.exports = SILENT_ON_NON_WRITABLE_LENGTH_SET ? function (O, length) {
  if (isArray(O) && !getOwnPropertyDescriptor(O, 'length').writable) {
    throw $TypeError('Cannot set read only .length');
  } return O.length = length;
} : function (O, length) {
  return O.length = length;
};


/***/ }),

/***/ "./node_modules/core-js/internals/classof-raw.js":
/*!*******************************************************!*\
  !*** ./node_modules/core-js/internals/classof-raw.js ***!
  \*******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");

var toString = uncurryThis({}.toString);
var stringSlice = uncurryThis(''.slice);

module.exports = function (it) {
  return stringSlice(toString(it), 8, -1);
};


/***/ }),

/***/ "./node_modules/core-js/internals/copy-constructor-properties.js":
/*!***********************************************************************!*\
  !*** ./node_modules/core-js/internals/copy-constructor-properties.js ***!
  \***********************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var ownKeys = __webpack_require__(/*! ../internals/own-keys */ "./node_modules/core-js/internals/own-keys.js");
var getOwnPropertyDescriptorModule = __webpack_require__(/*! ../internals/object-get-own-property-descriptor */ "./node_modules/core-js/internals/object-get-own-property-descriptor.js");
var definePropertyModule = __webpack_require__(/*! ../internals/object-define-property */ "./node_modules/core-js/internals/object-define-property.js");

module.exports = function (target, source, exceptions) {
  var keys = ownKeys(source);
  var defineProperty = definePropertyModule.f;
  var getOwnPropertyDescriptor = getOwnPropertyDescriptorModule.f;
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (!hasOwn(target, key) && !(exceptions && hasOwn(exceptions, key))) {
      defineProperty(target, key, getOwnPropertyDescriptor(source, key));
    }
  }
};


/***/ }),

/***/ "./node_modules/core-js/internals/create-non-enumerable-property.js":
/*!**************************************************************************!*\
  !*** ./node_modules/core-js/internals/create-non-enumerable-property.js ***!
  \**************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var definePropertyModule = __webpack_require__(/*! ../internals/object-define-property */ "./node_modules/core-js/internals/object-define-property.js");
var createPropertyDescriptor = __webpack_require__(/*! ../internals/create-property-descriptor */ "./node_modules/core-js/internals/create-property-descriptor.js");

module.exports = DESCRIPTORS ? function (object, key, value) {
  return definePropertyModule.f(object, key, createPropertyDescriptor(1, value));
} : function (object, key, value) {
  object[key] = value;
  return object;
};


/***/ }),

/***/ "./node_modules/core-js/internals/create-property-descriptor.js":
/*!**********************************************************************!*\
  !*** ./node_modules/core-js/internals/create-property-descriptor.js ***!
  \**********************************************************************/
/***/ (function(module) {


module.exports = function (bitmap, value) {
  return {
    enumerable: !(bitmap & 1),
    configurable: !(bitmap & 2),
    writable: !(bitmap & 4),
    value: value
  };
};


/***/ }),

/***/ "./node_modules/core-js/internals/define-built-in.js":
/*!***********************************************************!*\
  !*** ./node_modules/core-js/internals/define-built-in.js ***!
  \***********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var definePropertyModule = __webpack_require__(/*! ../internals/object-define-property */ "./node_modules/core-js/internals/object-define-property.js");
var makeBuiltIn = __webpack_require__(/*! ../internals/make-built-in */ "./node_modules/core-js/internals/make-built-in.js");
var defineGlobalProperty = __webpack_require__(/*! ../internals/define-global-property */ "./node_modules/core-js/internals/define-global-property.js");

module.exports = function (O, key, value, options) {
  if (!options) options = {};
  var simple = options.enumerable;
  var name = options.name !== undefined ? options.name : key;
  if (isCallable(value)) makeBuiltIn(value, name, options);
  if (options.global) {
    if (simple) O[key] = value;
    else defineGlobalProperty(key, value);
  } else {
    try {
      if (!options.unsafe) delete O[key];
      else if (O[key]) simple = true;
    } catch (error) { /* empty */ }
    if (simple) O[key] = value;
    else definePropertyModule.f(O, key, {
      value: value,
      enumerable: false,
      configurable: !options.nonConfigurable,
      writable: !options.nonWritable
    });
  } return O;
};


/***/ }),

/***/ "./node_modules/core-js/internals/define-global-property.js":
/*!******************************************************************!*\
  !*** ./node_modules/core-js/internals/define-global-property.js ***!
  \******************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");

// eslint-disable-next-line es/no-object-defineproperty -- safe
var defineProperty = Object.defineProperty;

module.exports = function (key, value) {
  try {
    defineProperty(global, key, { value: value, configurable: true, writable: true });
  } catch (error) {
    global[key] = value;
  } return value;
};


/***/ }),

/***/ "./node_modules/core-js/internals/descriptors.js":
/*!*******************************************************!*\
  !*** ./node_modules/core-js/internals/descriptors.js ***!
  \*******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");

// Detect IE8's incomplete defineProperty implementation
module.exports = !fails(function () {
  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
  return Object.defineProperty({}, 1, { get: function () { return 7; } })[1] != 7;
});


/***/ }),

/***/ "./node_modules/core-js/internals/document-all.js":
/*!********************************************************!*\
  !*** ./node_modules/core-js/internals/document-all.js ***!
  \********************************************************/
/***/ (function(module) {


var documentAll = typeof document == 'object' && document.all;

// https://tc39.es/ecma262/#sec-IsHTMLDDA-internal-slot
// eslint-disable-next-line unicorn/no-typeof-undefined -- required for testing
var IS_HTMLDDA = typeof documentAll == 'undefined' && documentAll !== undefined;

module.exports = {
  all: documentAll,
  IS_HTMLDDA: IS_HTMLDDA
};


/***/ }),

/***/ "./node_modules/core-js/internals/document-create-element.js":
/*!*******************************************************************!*\
  !*** ./node_modules/core-js/internals/document-create-element.js ***!
  \*******************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var isObject = __webpack_require__(/*! ../internals/is-object */ "./node_modules/core-js/internals/is-object.js");

var document = global.document;
// typeof document.createElement is 'object' in old IE
var EXISTS = isObject(document) && isObject(document.createElement);

module.exports = function (it) {
  return EXISTS ? document.createElement(it) : {};
};


/***/ }),

/***/ "./node_modules/core-js/internals/does-not-exceed-safe-integer.js":
/*!************************************************************************!*\
  !*** ./node_modules/core-js/internals/does-not-exceed-safe-integer.js ***!
  \************************************************************************/
/***/ (function(module) {


var $TypeError = TypeError;
var MAX_SAFE_INTEGER = 0x1FFFFFFFFFFFFF; // 2 ** 53 - 1 == 9007199254740991

module.exports = function (it) {
  if (it > MAX_SAFE_INTEGER) throw $TypeError('Maximum allowed index exceeded');
  return it;
};


/***/ }),

/***/ "./node_modules/core-js/internals/engine-user-agent.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/engine-user-agent.js ***!
  \*************************************************************/
/***/ (function(module) {


module.exports = typeof navigator != 'undefined' && String(navigator.userAgent) || '';


/***/ }),

/***/ "./node_modules/core-js/internals/engine-v8-version.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/engine-v8-version.js ***!
  \*************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var userAgent = __webpack_require__(/*! ../internals/engine-user-agent */ "./node_modules/core-js/internals/engine-user-agent.js");

var process = global.process;
var Deno = global.Deno;
var versions = process && process.versions || Deno && Deno.version;
var v8 = versions && versions.v8;
var match, version;

if (v8) {
  match = v8.split('.');
  // in old Chrome, versions of V8 isn't V8 = Chrome / 10
  // but their correct versions are not interesting for us
  version = match[0] > 0 && match[0] < 4 ? 1 : +(match[0] + match[1]);
}

// BrowserFS NodeJS `process` polyfill incorrectly set `.v8` to `0.0`
// so check `userAgent` even if `.v8` exists, but 0
if (!version && userAgent) {
  match = userAgent.match(/Edge\/(\d+)/);
  if (!match || match[1] >= 74) {
    match = userAgent.match(/Chrome\/(\d+)/);
    if (match) version = +match[1];
  }
}

module.exports = version;


/***/ }),

/***/ "./node_modules/core-js/internals/enum-bug-keys.js":
/*!*********************************************************!*\
  !*** ./node_modules/core-js/internals/enum-bug-keys.js ***!
  \*********************************************************/
/***/ (function(module) {


// IE8- don't enum bug keys
module.exports = [
  'constructor',
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toLocaleString',
  'toString',
  'valueOf'
];


/***/ }),

/***/ "./node_modules/core-js/internals/export.js":
/*!**************************************************!*\
  !*** ./node_modules/core-js/internals/export.js ***!
  \**************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var getOwnPropertyDescriptor = (__webpack_require__(/*! ../internals/object-get-own-property-descriptor */ "./node_modules/core-js/internals/object-get-own-property-descriptor.js").f);
var createNonEnumerableProperty = __webpack_require__(/*! ../internals/create-non-enumerable-property */ "./node_modules/core-js/internals/create-non-enumerable-property.js");
var defineBuiltIn = __webpack_require__(/*! ../internals/define-built-in */ "./node_modules/core-js/internals/define-built-in.js");
var defineGlobalProperty = __webpack_require__(/*! ../internals/define-global-property */ "./node_modules/core-js/internals/define-global-property.js");
var copyConstructorProperties = __webpack_require__(/*! ../internals/copy-constructor-properties */ "./node_modules/core-js/internals/copy-constructor-properties.js");
var isForced = __webpack_require__(/*! ../internals/is-forced */ "./node_modules/core-js/internals/is-forced.js");

/*
  options.target         - name of the target object
  options.global         - target is the global object
  options.stat           - export as static methods of target
  options.proto          - export as prototype methods of target
  options.real           - real prototype method for the `pure` version
  options.forced         - export even if the native feature is available
  options.bind           - bind methods to the target, required for the `pure` version
  options.wrap           - wrap constructors to preventing global pollution, required for the `pure` version
  options.unsafe         - use the simple assignment of property instead of delete + defineProperty
  options.sham           - add a flag to not completely full polyfills
  options.enumerable     - export as enumerable property
  options.dontCallGetSet - prevent calling a getter on target
  options.name           - the .name of the function if it does not match the key
*/
module.exports = function (options, source) {
  var TARGET = options.target;
  var GLOBAL = options.global;
  var STATIC = options.stat;
  var FORCED, target, key, targetProperty, sourceProperty, descriptor;
  if (GLOBAL) {
    target = global;
  } else if (STATIC) {
    target = global[TARGET] || defineGlobalProperty(TARGET, {});
  } else {
    target = (global[TARGET] || {}).prototype;
  }
  if (target) for (key in source) {
    sourceProperty = source[key];
    if (options.dontCallGetSet) {
      descriptor = getOwnPropertyDescriptor(target, key);
      targetProperty = descriptor && descriptor.value;
    } else targetProperty = target[key];
    FORCED = isForced(GLOBAL ? key : TARGET + (STATIC ? '.' : '#') + key, options.forced);
    // contained in target
    if (!FORCED && targetProperty !== undefined) {
      if (typeof sourceProperty == typeof targetProperty) continue;
      copyConstructorProperties(sourceProperty, targetProperty);
    }
    // add a flag to not completely full polyfills
    if (options.sham || (targetProperty && targetProperty.sham)) {
      createNonEnumerableProperty(sourceProperty, 'sham', true);
    }
    defineBuiltIn(target, key, sourceProperty, options);
  }
};


/***/ }),

/***/ "./node_modules/core-js/internals/fails.js":
/*!*************************************************!*\
  !*** ./node_modules/core-js/internals/fails.js ***!
  \*************************************************/
/***/ (function(module) {


module.exports = function (exec) {
  try {
    return !!exec();
  } catch (error) {
    return true;
  }
};


/***/ }),

/***/ "./node_modules/core-js/internals/function-bind-native.js":
/*!****************************************************************!*\
  !*** ./node_modules/core-js/internals/function-bind-native.js ***!
  \****************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");

module.exports = !fails(function () {
  // eslint-disable-next-line es/no-function-prototype-bind -- safe
  var test = (function () { /* empty */ }).bind();
  // eslint-disable-next-line no-prototype-builtins -- safe
  return typeof test != 'function' || test.hasOwnProperty('prototype');
});


/***/ }),

/***/ "./node_modules/core-js/internals/function-call.js":
/*!*********************************************************!*\
  !*** ./node_modules/core-js/internals/function-call.js ***!
  \*********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var NATIVE_BIND = __webpack_require__(/*! ../internals/function-bind-native */ "./node_modules/core-js/internals/function-bind-native.js");

var call = Function.prototype.call;

module.exports = NATIVE_BIND ? call.bind(call) : function () {
  return call.apply(call, arguments);
};


/***/ }),

/***/ "./node_modules/core-js/internals/function-name.js":
/*!*********************************************************!*\
  !*** ./node_modules/core-js/internals/function-name.js ***!
  \*********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");

var FunctionPrototype = Function.prototype;
// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
var getDescriptor = DESCRIPTORS && Object.getOwnPropertyDescriptor;

var EXISTS = hasOwn(FunctionPrototype, 'name');
// additional protection from minified / mangled / dropped function names
var PROPER = EXISTS && (function something() { /* empty */ }).name === 'something';
var CONFIGURABLE = EXISTS && (!DESCRIPTORS || (DESCRIPTORS && getDescriptor(FunctionPrototype, 'name').configurable));

module.exports = {
  EXISTS: EXISTS,
  PROPER: PROPER,
  CONFIGURABLE: CONFIGURABLE
};


/***/ }),

/***/ "./node_modules/core-js/internals/function-uncurry-this.js":
/*!*****************************************************************!*\
  !*** ./node_modules/core-js/internals/function-uncurry-this.js ***!
  \*****************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var NATIVE_BIND = __webpack_require__(/*! ../internals/function-bind-native */ "./node_modules/core-js/internals/function-bind-native.js");

var FunctionPrototype = Function.prototype;
var call = FunctionPrototype.call;
var uncurryThisWithBind = NATIVE_BIND && FunctionPrototype.bind.bind(call, call);

module.exports = NATIVE_BIND ? uncurryThisWithBind : function (fn) {
  return function () {
    return call.apply(fn, arguments);
  };
};


/***/ }),

/***/ "./node_modules/core-js/internals/get-built-in.js":
/*!********************************************************!*\
  !*** ./node_modules/core-js/internals/get-built-in.js ***!
  \********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");

var aFunction = function (argument) {
  return isCallable(argument) ? argument : undefined;
};

module.exports = function (namespace, method) {
  return arguments.length < 2 ? aFunction(global[namespace]) : global[namespace] && global[namespace][method];
};


/***/ }),

/***/ "./node_modules/core-js/internals/get-method.js":
/*!******************************************************!*\
  !*** ./node_modules/core-js/internals/get-method.js ***!
  \******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var aCallable = __webpack_require__(/*! ../internals/a-callable */ "./node_modules/core-js/internals/a-callable.js");
var isNullOrUndefined = __webpack_require__(/*! ../internals/is-null-or-undefined */ "./node_modules/core-js/internals/is-null-or-undefined.js");

// `GetMethod` abstract operation
// https://tc39.es/ecma262/#sec-getmethod
module.exports = function (V, P) {
  var func = V[P];
  return isNullOrUndefined(func) ? undefined : aCallable(func);
};


/***/ }),

/***/ "./node_modules/core-js/internals/global.js":
/*!**************************************************!*\
  !*** ./node_modules/core-js/internals/global.js ***!
  \**************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var check = function (it) {
  return it && it.Math == Math && it;
};

// https://github.com/zloirock/core-js/issues/86#issuecomment-115759028
module.exports =
  // eslint-disable-next-line es/no-global-this -- safe
  check(typeof globalThis == 'object' && globalThis) ||
  check(typeof window == 'object' && window) ||
  // eslint-disable-next-line no-restricted-globals -- safe
  check(typeof self == 'object' && self) ||
  check(typeof __webpack_require__.g == 'object' && __webpack_require__.g) ||
  // eslint-disable-next-line no-new-func -- fallback
  (function () { return this; })() || this || Function('return this')();


/***/ }),

/***/ "./node_modules/core-js/internals/has-own-property.js":
/*!************************************************************!*\
  !*** ./node_modules/core-js/internals/has-own-property.js ***!
  \************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var toObject = __webpack_require__(/*! ../internals/to-object */ "./node_modules/core-js/internals/to-object.js");

var hasOwnProperty = uncurryThis({}.hasOwnProperty);

// `HasOwnProperty` abstract operation
// https://tc39.es/ecma262/#sec-hasownproperty
// eslint-disable-next-line es/no-object-hasown -- safe
module.exports = Object.hasOwn || function hasOwn(it, key) {
  return hasOwnProperty(toObject(it), key);
};


/***/ }),

/***/ "./node_modules/core-js/internals/hidden-keys.js":
/*!*******************************************************!*\
  !*** ./node_modules/core-js/internals/hidden-keys.js ***!
  \*******************************************************/
/***/ (function(module) {


module.exports = {};


/***/ }),

/***/ "./node_modules/core-js/internals/ie8-dom-define.js":
/*!**********************************************************!*\
  !*** ./node_modules/core-js/internals/ie8-dom-define.js ***!
  \**********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");
var createElement = __webpack_require__(/*! ../internals/document-create-element */ "./node_modules/core-js/internals/document-create-element.js");

// Thanks to IE8 for its funny defineProperty
module.exports = !DESCRIPTORS && !fails(function () {
  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
  return Object.defineProperty(createElement('div'), 'a', {
    get: function () { return 7; }
  }).a != 7;
});


/***/ }),

/***/ "./node_modules/core-js/internals/indexed-object.js":
/*!**********************************************************!*\
  !*** ./node_modules/core-js/internals/indexed-object.js ***!
  \**********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");
var classof = __webpack_require__(/*! ../internals/classof-raw */ "./node_modules/core-js/internals/classof-raw.js");

var $Object = Object;
var split = uncurryThis(''.split);

// fallback for non-array-like ES3 and non-enumerable old V8 strings
module.exports = fails(function () {
  // throws an error in rhino, see https://github.com/mozilla/rhino/issues/346
  // eslint-disable-next-line no-prototype-builtins -- safe
  return !$Object('z').propertyIsEnumerable(0);
}) ? function (it) {
  return classof(it) == 'String' ? split(it, '') : $Object(it);
} : $Object;


/***/ }),

/***/ "./node_modules/core-js/internals/inspect-source.js":
/*!**********************************************************!*\
  !*** ./node_modules/core-js/internals/inspect-source.js ***!
  \**********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var store = __webpack_require__(/*! ../internals/shared-store */ "./node_modules/core-js/internals/shared-store.js");

var functionToString = uncurryThis(Function.toString);

// this helper broken in `core-js@3.4.1-3.4.4`, so we can't use `shared` helper
if (!isCallable(store.inspectSource)) {
  store.inspectSource = function (it) {
    return functionToString(it);
  };
}

module.exports = store.inspectSource;


/***/ }),

/***/ "./node_modules/core-js/internals/internal-state.js":
/*!**********************************************************!*\
  !*** ./node_modules/core-js/internals/internal-state.js ***!
  \**********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var NATIVE_WEAK_MAP = __webpack_require__(/*! ../internals/weak-map-basic-detection */ "./node_modules/core-js/internals/weak-map-basic-detection.js");
var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var isObject = __webpack_require__(/*! ../internals/is-object */ "./node_modules/core-js/internals/is-object.js");
var createNonEnumerableProperty = __webpack_require__(/*! ../internals/create-non-enumerable-property */ "./node_modules/core-js/internals/create-non-enumerable-property.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var shared = __webpack_require__(/*! ../internals/shared-store */ "./node_modules/core-js/internals/shared-store.js");
var sharedKey = __webpack_require__(/*! ../internals/shared-key */ "./node_modules/core-js/internals/shared-key.js");
var hiddenKeys = __webpack_require__(/*! ../internals/hidden-keys */ "./node_modules/core-js/internals/hidden-keys.js");

var OBJECT_ALREADY_INITIALIZED = 'Object already initialized';
var TypeError = global.TypeError;
var WeakMap = global.WeakMap;
var set, get, has;

var enforce = function (it) {
  return has(it) ? get(it) : set(it, {});
};

var getterFor = function (TYPE) {
  return function (it) {
    var state;
    if (!isObject(it) || (state = get(it)).type !== TYPE) {
      throw TypeError('Incompatible receiver, ' + TYPE + ' required');
    } return state;
  };
};

if (NATIVE_WEAK_MAP || shared.state) {
  var store = shared.state || (shared.state = new WeakMap());
  /* eslint-disable no-self-assign -- prototype methods protection */
  store.get = store.get;
  store.has = store.has;
  store.set = store.set;
  /* eslint-enable no-self-assign -- prototype methods protection */
  set = function (it, metadata) {
    if (store.has(it)) throw TypeError(OBJECT_ALREADY_INITIALIZED);
    metadata.facade = it;
    store.set(it, metadata);
    return metadata;
  };
  get = function (it) {
    return store.get(it) || {};
  };
  has = function (it) {
    return store.has(it);
  };
} else {
  var STATE = sharedKey('state');
  hiddenKeys[STATE] = true;
  set = function (it, metadata) {
    if (hasOwn(it, STATE)) throw TypeError(OBJECT_ALREADY_INITIALIZED);
    metadata.facade = it;
    createNonEnumerableProperty(it, STATE, metadata);
    return metadata;
  };
  get = function (it) {
    return hasOwn(it, STATE) ? it[STATE] : {};
  };
  has = function (it) {
    return hasOwn(it, STATE);
  };
}

module.exports = {
  set: set,
  get: get,
  has: has,
  enforce: enforce,
  getterFor: getterFor
};


/***/ }),

/***/ "./node_modules/core-js/internals/is-array.js":
/*!****************************************************!*\
  !*** ./node_modules/core-js/internals/is-array.js ***!
  \****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var classof = __webpack_require__(/*! ../internals/classof-raw */ "./node_modules/core-js/internals/classof-raw.js");

// `IsArray` abstract operation
// https://tc39.es/ecma262/#sec-isarray
// eslint-disable-next-line es/no-array-isarray -- safe
module.exports = Array.isArray || function isArray(argument) {
  return classof(argument) == 'Array';
};


/***/ }),

/***/ "./node_modules/core-js/internals/is-callable.js":
/*!*******************************************************!*\
  !*** ./node_modules/core-js/internals/is-callable.js ***!
  \*******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var $documentAll = __webpack_require__(/*! ../internals/document-all */ "./node_modules/core-js/internals/document-all.js");

var documentAll = $documentAll.all;

// `IsCallable` abstract operation
// https://tc39.es/ecma262/#sec-iscallable
module.exports = $documentAll.IS_HTMLDDA ? function (argument) {
  return typeof argument == 'function' || argument === documentAll;
} : function (argument) {
  return typeof argument == 'function';
};


/***/ }),

/***/ "./node_modules/core-js/internals/is-forced.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/is-forced.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");

var replacement = /#|\.prototype\./;

var isForced = function (feature, detection) {
  var value = data[normalize(feature)];
  return value == POLYFILL ? true
    : value == NATIVE ? false
    : isCallable(detection) ? fails(detection)
    : !!detection;
};

var normalize = isForced.normalize = function (string) {
  return String(string).replace(replacement, '.').toLowerCase();
};

var data = isForced.data = {};
var NATIVE = isForced.NATIVE = 'N';
var POLYFILL = isForced.POLYFILL = 'P';

module.exports = isForced;


/***/ }),

/***/ "./node_modules/core-js/internals/is-null-or-undefined.js":
/*!****************************************************************!*\
  !*** ./node_modules/core-js/internals/is-null-or-undefined.js ***!
  \****************************************************************/
/***/ (function(module) {


// we can't use just `it == null` since of `document.all` special case
// https://tc39.es/ecma262/#sec-IsHTMLDDA-internal-slot-aec
module.exports = function (it) {
  return it === null || it === undefined;
};


/***/ }),

/***/ "./node_modules/core-js/internals/is-object.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/is-object.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var $documentAll = __webpack_require__(/*! ../internals/document-all */ "./node_modules/core-js/internals/document-all.js");

var documentAll = $documentAll.all;

module.exports = $documentAll.IS_HTMLDDA ? function (it) {
  return typeof it == 'object' ? it !== null : isCallable(it) || it === documentAll;
} : function (it) {
  return typeof it == 'object' ? it !== null : isCallable(it);
};


/***/ }),

/***/ "./node_modules/core-js/internals/is-pure.js":
/*!***************************************************!*\
  !*** ./node_modules/core-js/internals/is-pure.js ***!
  \***************************************************/
/***/ (function(module) {


module.exports = false;


/***/ }),

/***/ "./node_modules/core-js/internals/is-symbol.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/is-symbol.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var getBuiltIn = __webpack_require__(/*! ../internals/get-built-in */ "./node_modules/core-js/internals/get-built-in.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var isPrototypeOf = __webpack_require__(/*! ../internals/object-is-prototype-of */ "./node_modules/core-js/internals/object-is-prototype-of.js");
var USE_SYMBOL_AS_UID = __webpack_require__(/*! ../internals/use-symbol-as-uid */ "./node_modules/core-js/internals/use-symbol-as-uid.js");

var $Object = Object;

module.exports = USE_SYMBOL_AS_UID ? function (it) {
  return typeof it == 'symbol';
} : function (it) {
  var $Symbol = getBuiltIn('Symbol');
  return isCallable($Symbol) && isPrototypeOf($Symbol.prototype, $Object(it));
};


/***/ }),

/***/ "./node_modules/core-js/internals/length-of-array-like.js":
/*!****************************************************************!*\
  !*** ./node_modules/core-js/internals/length-of-array-like.js ***!
  \****************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var toLength = __webpack_require__(/*! ../internals/to-length */ "./node_modules/core-js/internals/to-length.js");

// `LengthOfArrayLike` abstract operation
// https://tc39.es/ecma262/#sec-lengthofarraylike
module.exports = function (obj) {
  return toLength(obj.length);
};


/***/ }),

/***/ "./node_modules/core-js/internals/make-built-in.js":
/*!*********************************************************!*\
  !*** ./node_modules/core-js/internals/make-built-in.js ***!
  \*********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var CONFIGURABLE_FUNCTION_NAME = (__webpack_require__(/*! ../internals/function-name */ "./node_modules/core-js/internals/function-name.js").CONFIGURABLE);
var inspectSource = __webpack_require__(/*! ../internals/inspect-source */ "./node_modules/core-js/internals/inspect-source.js");
var InternalStateModule = __webpack_require__(/*! ../internals/internal-state */ "./node_modules/core-js/internals/internal-state.js");

var enforceInternalState = InternalStateModule.enforce;
var getInternalState = InternalStateModule.get;
var $String = String;
// eslint-disable-next-line es/no-object-defineproperty -- safe
var defineProperty = Object.defineProperty;
var stringSlice = uncurryThis(''.slice);
var replace = uncurryThis(''.replace);
var join = uncurryThis([].join);

var CONFIGURABLE_LENGTH = DESCRIPTORS && !fails(function () {
  return defineProperty(function () { /* empty */ }, 'length', { value: 8 }).length !== 8;
});

var TEMPLATE = String(String).split('String');

var makeBuiltIn = module.exports = function (value, name, options) {
  if (stringSlice($String(name), 0, 7) === 'Symbol(') {
    name = '[' + replace($String(name), /^Symbol\(([^)]*)\)/, '$1') + ']';
  }
  if (options && options.getter) name = 'get ' + name;
  if (options && options.setter) name = 'set ' + name;
  if (!hasOwn(value, 'name') || (CONFIGURABLE_FUNCTION_NAME && value.name !== name)) {
    if (DESCRIPTORS) defineProperty(value, 'name', { value: name, configurable: true });
    else value.name = name;
  }
  if (CONFIGURABLE_LENGTH && options && hasOwn(options, 'arity') && value.length !== options.arity) {
    defineProperty(value, 'length', { value: options.arity });
  }
  try {
    if (options && hasOwn(options, 'constructor') && options.constructor) {
      if (DESCRIPTORS) defineProperty(value, 'prototype', { writable: false });
    // in V8 ~ Chrome 53, prototypes of some methods, like `Array.prototype.values`, are non-writable
    } else if (value.prototype) value.prototype = undefined;
  } catch (error) { /* empty */ }
  var state = enforceInternalState(value);
  if (!hasOwn(state, 'source')) {
    state.source = join(TEMPLATE, typeof name == 'string' ? name : '');
  } return value;
};

// add fake Function#toString for correct work wrapped methods / constructors with methods like LoDash isNative
// eslint-disable-next-line no-extend-native -- required
Function.prototype.toString = makeBuiltIn(function toString() {
  return isCallable(this) && getInternalState(this).source || inspectSource(this);
}, 'toString');


/***/ }),

/***/ "./node_modules/core-js/internals/math-trunc.js":
/*!******************************************************!*\
  !*** ./node_modules/core-js/internals/math-trunc.js ***!
  \******************************************************/
/***/ (function(module) {


var ceil = Math.ceil;
var floor = Math.floor;

// `Math.trunc` method
// https://tc39.es/ecma262/#sec-math.trunc
// eslint-disable-next-line es/no-math-trunc -- safe
module.exports = Math.trunc || function trunc(x) {
  var n = +x;
  return (n > 0 ? floor : ceil)(n);
};


/***/ }),

/***/ "./node_modules/core-js/internals/object-define-property.js":
/*!******************************************************************!*\
  !*** ./node_modules/core-js/internals/object-define-property.js ***!
  \******************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var IE8_DOM_DEFINE = __webpack_require__(/*! ../internals/ie8-dom-define */ "./node_modules/core-js/internals/ie8-dom-define.js");
var V8_PROTOTYPE_DEFINE_BUG = __webpack_require__(/*! ../internals/v8-prototype-define-bug */ "./node_modules/core-js/internals/v8-prototype-define-bug.js");
var anObject = __webpack_require__(/*! ../internals/an-object */ "./node_modules/core-js/internals/an-object.js");
var toPropertyKey = __webpack_require__(/*! ../internals/to-property-key */ "./node_modules/core-js/internals/to-property-key.js");

var $TypeError = TypeError;
// eslint-disable-next-line es/no-object-defineproperty -- safe
var $defineProperty = Object.defineProperty;
// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
var $getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
var ENUMERABLE = 'enumerable';
var CONFIGURABLE = 'configurable';
var WRITABLE = 'writable';

// `Object.defineProperty` method
// https://tc39.es/ecma262/#sec-object.defineproperty
exports.f = DESCRIPTORS ? V8_PROTOTYPE_DEFINE_BUG ? function defineProperty(O, P, Attributes) {
  anObject(O);
  P = toPropertyKey(P);
  anObject(Attributes);
  if (typeof O === 'function' && P === 'prototype' && 'value' in Attributes && WRITABLE in Attributes && !Attributes[WRITABLE]) {
    var current = $getOwnPropertyDescriptor(O, P);
    if (current && current[WRITABLE]) {
      O[P] = Attributes.value;
      Attributes = {
        configurable: CONFIGURABLE in Attributes ? Attributes[CONFIGURABLE] : current[CONFIGURABLE],
        enumerable: ENUMERABLE in Attributes ? Attributes[ENUMERABLE] : current[ENUMERABLE],
        writable: false
      };
    }
  } return $defineProperty(O, P, Attributes);
} : $defineProperty : function defineProperty(O, P, Attributes) {
  anObject(O);
  P = toPropertyKey(P);
  anObject(Attributes);
  if (IE8_DOM_DEFINE) try {
    return $defineProperty(O, P, Attributes);
  } catch (error) { /* empty */ }
  if ('get' in Attributes || 'set' in Attributes) throw $TypeError('Accessors not supported');
  if ('value' in Attributes) O[P] = Attributes.value;
  return O;
};


/***/ }),

/***/ "./node_modules/core-js/internals/object-get-own-property-descriptor.js":
/*!******************************************************************************!*\
  !*** ./node_modules/core-js/internals/object-get-own-property-descriptor.js ***!
  \******************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var call = __webpack_require__(/*! ../internals/function-call */ "./node_modules/core-js/internals/function-call.js");
var propertyIsEnumerableModule = __webpack_require__(/*! ../internals/object-property-is-enumerable */ "./node_modules/core-js/internals/object-property-is-enumerable.js");
var createPropertyDescriptor = __webpack_require__(/*! ../internals/create-property-descriptor */ "./node_modules/core-js/internals/create-property-descriptor.js");
var toIndexedObject = __webpack_require__(/*! ../internals/to-indexed-object */ "./node_modules/core-js/internals/to-indexed-object.js");
var toPropertyKey = __webpack_require__(/*! ../internals/to-property-key */ "./node_modules/core-js/internals/to-property-key.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var IE8_DOM_DEFINE = __webpack_require__(/*! ../internals/ie8-dom-define */ "./node_modules/core-js/internals/ie8-dom-define.js");

// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
var $getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

// `Object.getOwnPropertyDescriptor` method
// https://tc39.es/ecma262/#sec-object.getownpropertydescriptor
exports.f = DESCRIPTORS ? $getOwnPropertyDescriptor : function getOwnPropertyDescriptor(O, P) {
  O = toIndexedObject(O);
  P = toPropertyKey(P);
  if (IE8_DOM_DEFINE) try {
    return $getOwnPropertyDescriptor(O, P);
  } catch (error) { /* empty */ }
  if (hasOwn(O, P)) return createPropertyDescriptor(!call(propertyIsEnumerableModule.f, O, P), O[P]);
};


/***/ }),

/***/ "./node_modules/core-js/internals/object-get-own-property-names.js":
/*!*************************************************************************!*\
  !*** ./node_modules/core-js/internals/object-get-own-property-names.js ***!
  \*************************************************************************/
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var internalObjectKeys = __webpack_require__(/*! ../internals/object-keys-internal */ "./node_modules/core-js/internals/object-keys-internal.js");
var enumBugKeys = __webpack_require__(/*! ../internals/enum-bug-keys */ "./node_modules/core-js/internals/enum-bug-keys.js");

var hiddenKeys = enumBugKeys.concat('length', 'prototype');

// `Object.getOwnPropertyNames` method
// https://tc39.es/ecma262/#sec-object.getownpropertynames
// eslint-disable-next-line es/no-object-getownpropertynames -- safe
exports.f = Object.getOwnPropertyNames || function getOwnPropertyNames(O) {
  return internalObjectKeys(O, hiddenKeys);
};


/***/ }),

/***/ "./node_modules/core-js/internals/object-get-own-property-symbols.js":
/*!***************************************************************************!*\
  !*** ./node_modules/core-js/internals/object-get-own-property-symbols.js ***!
  \***************************************************************************/
/***/ (function(__unused_webpack_module, exports) {


// eslint-disable-next-line es/no-object-getownpropertysymbols -- safe
exports.f = Object.getOwnPropertySymbols;


/***/ }),

/***/ "./node_modules/core-js/internals/object-is-prototype-of.js":
/*!******************************************************************!*\
  !*** ./node_modules/core-js/internals/object-is-prototype-of.js ***!
  \******************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");

module.exports = uncurryThis({}.isPrototypeOf);


/***/ }),

/***/ "./node_modules/core-js/internals/object-keys-internal.js":
/*!****************************************************************!*\
  !*** ./node_modules/core-js/internals/object-keys-internal.js ***!
  \****************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var toIndexedObject = __webpack_require__(/*! ../internals/to-indexed-object */ "./node_modules/core-js/internals/to-indexed-object.js");
var indexOf = (__webpack_require__(/*! ../internals/array-includes */ "./node_modules/core-js/internals/array-includes.js").indexOf);
var hiddenKeys = __webpack_require__(/*! ../internals/hidden-keys */ "./node_modules/core-js/internals/hidden-keys.js");

var push = uncurryThis([].push);

module.exports = function (object, names) {
  var O = toIndexedObject(object);
  var i = 0;
  var result = [];
  var key;
  for (key in O) !hasOwn(hiddenKeys, key) && hasOwn(O, key) && push(result, key);
  // Don't enum bug & hidden keys
  while (names.length > i) if (hasOwn(O, key = names[i++])) {
    ~indexOf(result, key) || push(result, key);
  }
  return result;
};


/***/ }),

/***/ "./node_modules/core-js/internals/object-property-is-enumerable.js":
/*!*************************************************************************!*\
  !*** ./node_modules/core-js/internals/object-property-is-enumerable.js ***!
  \*************************************************************************/
/***/ (function(__unused_webpack_module, exports) {


var $propertyIsEnumerable = {}.propertyIsEnumerable;
// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

// Nashorn ~ JDK8 bug
var NASHORN_BUG = getOwnPropertyDescriptor && !$propertyIsEnumerable.call({ 1: 2 }, 1);

// `Object.prototype.propertyIsEnumerable` method implementation
// https://tc39.es/ecma262/#sec-object.prototype.propertyisenumerable
exports.f = NASHORN_BUG ? function propertyIsEnumerable(V) {
  var descriptor = getOwnPropertyDescriptor(this, V);
  return !!descriptor && descriptor.enumerable;
} : $propertyIsEnumerable;


/***/ }),

/***/ "./node_modules/core-js/internals/ordinary-to-primitive.js":
/*!*****************************************************************!*\
  !*** ./node_modules/core-js/internals/ordinary-to-primitive.js ***!
  \*****************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var call = __webpack_require__(/*! ../internals/function-call */ "./node_modules/core-js/internals/function-call.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");
var isObject = __webpack_require__(/*! ../internals/is-object */ "./node_modules/core-js/internals/is-object.js");

var $TypeError = TypeError;

// `OrdinaryToPrimitive` abstract operation
// https://tc39.es/ecma262/#sec-ordinarytoprimitive
module.exports = function (input, pref) {
  var fn, val;
  if (pref === 'string' && isCallable(fn = input.toString) && !isObject(val = call(fn, input))) return val;
  if (isCallable(fn = input.valueOf) && !isObject(val = call(fn, input))) return val;
  if (pref !== 'string' && isCallable(fn = input.toString) && !isObject(val = call(fn, input))) return val;
  throw $TypeError("Can't convert object to primitive value");
};


/***/ }),

/***/ "./node_modules/core-js/internals/own-keys.js":
/*!****************************************************!*\
  !*** ./node_modules/core-js/internals/own-keys.js ***!
  \****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var getBuiltIn = __webpack_require__(/*! ../internals/get-built-in */ "./node_modules/core-js/internals/get-built-in.js");
var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");
var getOwnPropertyNamesModule = __webpack_require__(/*! ../internals/object-get-own-property-names */ "./node_modules/core-js/internals/object-get-own-property-names.js");
var getOwnPropertySymbolsModule = __webpack_require__(/*! ../internals/object-get-own-property-symbols */ "./node_modules/core-js/internals/object-get-own-property-symbols.js");
var anObject = __webpack_require__(/*! ../internals/an-object */ "./node_modules/core-js/internals/an-object.js");

var concat = uncurryThis([].concat);

// all object keys, includes non-enumerable and symbols
module.exports = getBuiltIn('Reflect', 'ownKeys') || function ownKeys(it) {
  var keys = getOwnPropertyNamesModule.f(anObject(it));
  var getOwnPropertySymbols = getOwnPropertySymbolsModule.f;
  return getOwnPropertySymbols ? concat(keys, getOwnPropertySymbols(it)) : keys;
};


/***/ }),

/***/ "./node_modules/core-js/internals/require-object-coercible.js":
/*!********************************************************************!*\
  !*** ./node_modules/core-js/internals/require-object-coercible.js ***!
  \********************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var isNullOrUndefined = __webpack_require__(/*! ../internals/is-null-or-undefined */ "./node_modules/core-js/internals/is-null-or-undefined.js");

var $TypeError = TypeError;

// `RequireObjectCoercible` abstract operation
// https://tc39.es/ecma262/#sec-requireobjectcoercible
module.exports = function (it) {
  if (isNullOrUndefined(it)) throw $TypeError("Can't call method on " + it);
  return it;
};


/***/ }),

/***/ "./node_modules/core-js/internals/shared-key.js":
/*!******************************************************!*\
  !*** ./node_modules/core-js/internals/shared-key.js ***!
  \******************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var shared = __webpack_require__(/*! ../internals/shared */ "./node_modules/core-js/internals/shared.js");
var uid = __webpack_require__(/*! ../internals/uid */ "./node_modules/core-js/internals/uid.js");

var keys = shared('keys');

module.exports = function (key) {
  return keys[key] || (keys[key] = uid(key));
};


/***/ }),

/***/ "./node_modules/core-js/internals/shared-store.js":
/*!********************************************************!*\
  !*** ./node_modules/core-js/internals/shared-store.js ***!
  \********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var defineGlobalProperty = __webpack_require__(/*! ../internals/define-global-property */ "./node_modules/core-js/internals/define-global-property.js");

var SHARED = '__core-js_shared__';
var store = global[SHARED] || defineGlobalProperty(SHARED, {});

module.exports = store;


/***/ }),

/***/ "./node_modules/core-js/internals/shared.js":
/*!**************************************************!*\
  !*** ./node_modules/core-js/internals/shared.js ***!
  \**************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var IS_PURE = __webpack_require__(/*! ../internals/is-pure */ "./node_modules/core-js/internals/is-pure.js");
var store = __webpack_require__(/*! ../internals/shared-store */ "./node_modules/core-js/internals/shared-store.js");

(module.exports = function (key, value) {
  return store[key] || (store[key] = value !== undefined ? value : {});
})('versions', []).push({
  version: '3.32.0',
  mode: IS_PURE ? 'pure' : 'global',
  copyright: '© 2014-2023 Denis Pushkarev (zloirock.ru)',
  license: 'https://github.com/zloirock/core-js/blob/v3.32.0/LICENSE',
  source: 'https://github.com/zloirock/core-js'
});


/***/ }),

/***/ "./node_modules/core-js/internals/symbol-constructor-detection.js":
/*!************************************************************************!*\
  !*** ./node_modules/core-js/internals/symbol-constructor-detection.js ***!
  \************************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


/* eslint-disable es/no-symbol -- required for testing */
var V8_VERSION = __webpack_require__(/*! ../internals/engine-v8-version */ "./node_modules/core-js/internals/engine-v8-version.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");
var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");

var $String = global.String;

// eslint-disable-next-line es/no-object-getownpropertysymbols -- required for testing
module.exports = !!Object.getOwnPropertySymbols && !fails(function () {
  var symbol = Symbol();
  // Chrome 38 Symbol has incorrect toString conversion
  // `get-own-property-symbols` polyfill symbols converted to object are not Symbol instances
  // nb: Do not call `String` directly to avoid this being optimized out to `symbol+''` which will,
  // of course, fail.
  return !$String(symbol) || !(Object(symbol) instanceof Symbol) ||
    // Chrome 38-40 symbols are not inherited from DOM collections prototypes to instances
    !Symbol.sham && V8_VERSION && V8_VERSION < 41;
});


/***/ }),

/***/ "./node_modules/core-js/internals/to-absolute-index.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/to-absolute-index.js ***!
  \*************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var toIntegerOrInfinity = __webpack_require__(/*! ../internals/to-integer-or-infinity */ "./node_modules/core-js/internals/to-integer-or-infinity.js");

var max = Math.max;
var min = Math.min;

// Helper for a popular repeating case of the spec:
// Let integer be ? ToInteger(index).
// If integer < 0, let result be max((length + integer), 0); else let result be min(integer, length).
module.exports = function (index, length) {
  var integer = toIntegerOrInfinity(index);
  return integer < 0 ? max(integer + length, 0) : min(integer, length);
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-indexed-object.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/to-indexed-object.js ***!
  \*************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


// toObject with fallback for non-array-like ES3 strings
var IndexedObject = __webpack_require__(/*! ../internals/indexed-object */ "./node_modules/core-js/internals/indexed-object.js");
var requireObjectCoercible = __webpack_require__(/*! ../internals/require-object-coercible */ "./node_modules/core-js/internals/require-object-coercible.js");

module.exports = function (it) {
  return IndexedObject(requireObjectCoercible(it));
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-integer-or-infinity.js":
/*!******************************************************************!*\
  !*** ./node_modules/core-js/internals/to-integer-or-infinity.js ***!
  \******************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var trunc = __webpack_require__(/*! ../internals/math-trunc */ "./node_modules/core-js/internals/math-trunc.js");

// `ToIntegerOrInfinity` abstract operation
// https://tc39.es/ecma262/#sec-tointegerorinfinity
module.exports = function (argument) {
  var number = +argument;
  // eslint-disable-next-line no-self-compare -- NaN check
  return number !== number || number === 0 ? 0 : trunc(number);
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-length.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/to-length.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var toIntegerOrInfinity = __webpack_require__(/*! ../internals/to-integer-or-infinity */ "./node_modules/core-js/internals/to-integer-or-infinity.js");

var min = Math.min;

// `ToLength` abstract operation
// https://tc39.es/ecma262/#sec-tolength
module.exports = function (argument) {
  return argument > 0 ? min(toIntegerOrInfinity(argument), 0x1FFFFFFFFFFFFF) : 0; // 2 ** 53 - 1 == 9007199254740991
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-object.js":
/*!*****************************************************!*\
  !*** ./node_modules/core-js/internals/to-object.js ***!
  \*****************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var requireObjectCoercible = __webpack_require__(/*! ../internals/require-object-coercible */ "./node_modules/core-js/internals/require-object-coercible.js");

var $Object = Object;

// `ToObject` abstract operation
// https://tc39.es/ecma262/#sec-toobject
module.exports = function (argument) {
  return $Object(requireObjectCoercible(argument));
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-primitive.js":
/*!********************************************************!*\
  !*** ./node_modules/core-js/internals/to-primitive.js ***!
  \********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var call = __webpack_require__(/*! ../internals/function-call */ "./node_modules/core-js/internals/function-call.js");
var isObject = __webpack_require__(/*! ../internals/is-object */ "./node_modules/core-js/internals/is-object.js");
var isSymbol = __webpack_require__(/*! ../internals/is-symbol */ "./node_modules/core-js/internals/is-symbol.js");
var getMethod = __webpack_require__(/*! ../internals/get-method */ "./node_modules/core-js/internals/get-method.js");
var ordinaryToPrimitive = __webpack_require__(/*! ../internals/ordinary-to-primitive */ "./node_modules/core-js/internals/ordinary-to-primitive.js");
var wellKnownSymbol = __webpack_require__(/*! ../internals/well-known-symbol */ "./node_modules/core-js/internals/well-known-symbol.js");

var $TypeError = TypeError;
var TO_PRIMITIVE = wellKnownSymbol('toPrimitive');

// `ToPrimitive` abstract operation
// https://tc39.es/ecma262/#sec-toprimitive
module.exports = function (input, pref) {
  if (!isObject(input) || isSymbol(input)) return input;
  var exoticToPrim = getMethod(input, TO_PRIMITIVE);
  var result;
  if (exoticToPrim) {
    if (pref === undefined) pref = 'default';
    result = call(exoticToPrim, input, pref);
    if (!isObject(result) || isSymbol(result)) return result;
    throw $TypeError("Can't convert object to primitive value");
  }
  if (pref === undefined) pref = 'number';
  return ordinaryToPrimitive(input, pref);
};


/***/ }),

/***/ "./node_modules/core-js/internals/to-property-key.js":
/*!***********************************************************!*\
  !*** ./node_modules/core-js/internals/to-property-key.js ***!
  \***********************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var toPrimitive = __webpack_require__(/*! ../internals/to-primitive */ "./node_modules/core-js/internals/to-primitive.js");
var isSymbol = __webpack_require__(/*! ../internals/is-symbol */ "./node_modules/core-js/internals/is-symbol.js");

// `ToPropertyKey` abstract operation
// https://tc39.es/ecma262/#sec-topropertykey
module.exports = function (argument) {
  var key = toPrimitive(argument, 'string');
  return isSymbol(key) ? key : key + '';
};


/***/ }),

/***/ "./node_modules/core-js/internals/try-to-string.js":
/*!*********************************************************!*\
  !*** ./node_modules/core-js/internals/try-to-string.js ***!
  \*********************************************************/
/***/ (function(module) {


var $String = String;

module.exports = function (argument) {
  try {
    return $String(argument);
  } catch (error) {
    return 'Object';
  }
};


/***/ }),

/***/ "./node_modules/core-js/internals/uid.js":
/*!***********************************************!*\
  !*** ./node_modules/core-js/internals/uid.js ***!
  \***********************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var uncurryThis = __webpack_require__(/*! ../internals/function-uncurry-this */ "./node_modules/core-js/internals/function-uncurry-this.js");

var id = 0;
var postfix = Math.random();
var toString = uncurryThis(1.0.toString);

module.exports = function (key) {
  return 'Symbol(' + (key === undefined ? '' : key) + ')_' + toString(++id + postfix, 36);
};


/***/ }),

/***/ "./node_modules/core-js/internals/use-symbol-as-uid.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/use-symbol-as-uid.js ***!
  \*************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


/* eslint-disable es/no-symbol -- required for testing */
var NATIVE_SYMBOL = __webpack_require__(/*! ../internals/symbol-constructor-detection */ "./node_modules/core-js/internals/symbol-constructor-detection.js");

module.exports = NATIVE_SYMBOL
  && !Symbol.sham
  && typeof Symbol.iterator == 'symbol';


/***/ }),

/***/ "./node_modules/core-js/internals/v8-prototype-define-bug.js":
/*!*******************************************************************!*\
  !*** ./node_modules/core-js/internals/v8-prototype-define-bug.js ***!
  \*******************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var DESCRIPTORS = __webpack_require__(/*! ../internals/descriptors */ "./node_modules/core-js/internals/descriptors.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");

// V8 ~ Chrome 36-
// https://bugs.chromium.org/p/v8/issues/detail?id=3334
module.exports = DESCRIPTORS && fails(function () {
  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
  return Object.defineProperty(function () { /* empty */ }, 'prototype', {
    value: 42,
    writable: false
  }).prototype != 42;
});


/***/ }),

/***/ "./node_modules/core-js/internals/weak-map-basic-detection.js":
/*!********************************************************************!*\
  !*** ./node_modules/core-js/internals/weak-map-basic-detection.js ***!
  \********************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var isCallable = __webpack_require__(/*! ../internals/is-callable */ "./node_modules/core-js/internals/is-callable.js");

var WeakMap = global.WeakMap;

module.exports = isCallable(WeakMap) && /native code/.test(String(WeakMap));


/***/ }),

/***/ "./node_modules/core-js/internals/well-known-symbol.js":
/*!*************************************************************!*\
  !*** ./node_modules/core-js/internals/well-known-symbol.js ***!
  \*************************************************************/
/***/ (function(module, __unused_webpack_exports, __webpack_require__) {


var global = __webpack_require__(/*! ../internals/global */ "./node_modules/core-js/internals/global.js");
var shared = __webpack_require__(/*! ../internals/shared */ "./node_modules/core-js/internals/shared.js");
var hasOwn = __webpack_require__(/*! ../internals/has-own-property */ "./node_modules/core-js/internals/has-own-property.js");
var uid = __webpack_require__(/*! ../internals/uid */ "./node_modules/core-js/internals/uid.js");
var NATIVE_SYMBOL = __webpack_require__(/*! ../internals/symbol-constructor-detection */ "./node_modules/core-js/internals/symbol-constructor-detection.js");
var USE_SYMBOL_AS_UID = __webpack_require__(/*! ../internals/use-symbol-as-uid */ "./node_modules/core-js/internals/use-symbol-as-uid.js");

var Symbol = global.Symbol;
var WellKnownSymbolsStore = shared('wks');
var createWellKnownSymbol = USE_SYMBOL_AS_UID ? Symbol['for'] || Symbol : Symbol && Symbol.withoutSetter || uid;

module.exports = function (name) {
  if (!hasOwn(WellKnownSymbolsStore, name)) {
    WellKnownSymbolsStore[name] = NATIVE_SYMBOL && hasOwn(Symbol, name)
      ? Symbol[name]
      : createWellKnownSymbol('Symbol.' + name);
  } return WellKnownSymbolsStore[name];
};


/***/ }),

/***/ "./node_modules/core-js/modules/es.array.push.js":
/*!*******************************************************!*\
  !*** ./node_modules/core-js/modules/es.array.push.js ***!
  \*******************************************************/
/***/ (function(__unused_webpack_module, __unused_webpack_exports, __webpack_require__) {


var $ = __webpack_require__(/*! ../internals/export */ "./node_modules/core-js/internals/export.js");
var toObject = __webpack_require__(/*! ../internals/to-object */ "./node_modules/core-js/internals/to-object.js");
var lengthOfArrayLike = __webpack_require__(/*! ../internals/length-of-array-like */ "./node_modules/core-js/internals/length-of-array-like.js");
var setArrayLength = __webpack_require__(/*! ../internals/array-set-length */ "./node_modules/core-js/internals/array-set-length.js");
var doesNotExceedSafeInteger = __webpack_require__(/*! ../internals/does-not-exceed-safe-integer */ "./node_modules/core-js/internals/does-not-exceed-safe-integer.js");
var fails = __webpack_require__(/*! ../internals/fails */ "./node_modules/core-js/internals/fails.js");

var INCORRECT_TO_LENGTH = fails(function () {
  return [].push.call({ length: 0x100000000 }, 1) !== 4294967297;
});

// V8 and Safari <= 15.4, FF < 23 throws InternalError
// https://bugs.chromium.org/p/v8/issues/detail?id=12681
var properErrorOnNonWritableLength = function () {
  try {
    // eslint-disable-next-line es/no-object-defineproperty -- safe
    Object.defineProperty([], 'length', { writable: false }).push();
  } catch (error) {
    return error instanceof TypeError;
  }
};

var FORCED = INCORRECT_TO_LENGTH || !properErrorOnNonWritableLength();

// `Array.prototype.push` method
// https://tc39.es/ecma262/#sec-array.prototype.push
$({ target: 'Array', proto: true, arity: 1, forced: FORCED }, {
  // eslint-disable-next-line no-unused-vars -- required for `.length`
  push: function push(item) {
    var O = toObject(this);
    var len = lengthOfArrayLike(O);
    var argCount = arguments.length;
    doesNotExceedSafeInteger(len + argCount);
    for (var i = 0; i < argCount; i++) {
      O[len] = arguments[i];
      len++;
    }
    setArrayLength(O, len);
    return len;
  }
});


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	!function() {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = function(module) {
/******/ 			var getter = module && module.__esModule ?
/******/ 				function() { return module['default']; } :
/******/ 				function() { return module; };
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	}();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	!function() {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = function(exports, definition) {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	}();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	!function() {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	}();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	!function() {
/******/ 		__webpack_require__.o = function(obj, prop) { return Object.prototype.hasOwnProperty.call(obj, prop); }
/******/ 	}();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	!function() {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = function(exports) {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	}();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
!function() {
/*!******************************!*\
  !*** ./src/entry/content.js ***!
  \******************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/entry/content/note-box/main */ "./src/entry/content/note-box/main.js");
/* harmony import */ var _entry_content_note_show_note__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/entry/content/note/show-note */ "./src/entry/content/note/show-note.js");
/* harmony import */ var _entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/entry/content/chatgpt-box/main */ "./src/entry/content/chatgpt-box/main.js");
/* harmony import */ var _entry_content_chat_gpt_show_box__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @/entry/content/chat-gpt/show-box */ "./src/entry/content/chat-gpt/show-box.js");
/* harmony import */ var _entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @/entry/content/note/note-highlight */ "./src/entry/content/note/note-highlight.js");
/* harmony import */ var _entry_content_highlight_highlight__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @/entry/content/highlight/highlight */ "./src/entry/content/highlight/highlight.js");







// check document ready
const _tid = setInterval(() => {
  if (document.readyState !== "complete") {
    return;
  }
  // document ready
  clearInterval(_tid);
  _init().then();
}, 1000);
async function _init() {
  await (0,_entry_content_note_box_main__WEBPACK_IMPORTED_MODULE_0__.createNoteBoxHtml)();
  await (0,_entry_content_chatgpt_box_main__WEBPACK_IMPORTED_MODULE_2__.createChatGptBoxHtml)();
  await (0,_entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_4__.noteHighlightProgress)();
  (0,_entry_content_note_note_highlight__WEBPACK_IMPORTED_MODULE_4__.noteHighlightObserver)();
  (0,_entry_content_highlight_highlight__WEBPACK_IMPORTED_MODULE_5__.highlightShortcut)();
}
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.type === "highlight") {
    (0,_entry_content_highlight_highlight__WEBPACK_IMPORTED_MODULE_5__.highlightSelectionText)();
    sendResponse();
    return true;
  }
  if (request.type === "note") {
    (0,_entry_content_note_show_note__WEBPACK_IMPORTED_MODULE_1__.showNote)(request.data);
    sendResponse();
    return true;
  }
  if (request.type === "chat-gpt") {
    (0,_entry_content_chat_gpt_show_box__WEBPACK_IMPORTED_MODULE_3__.showBox)(request.data, request.typeId);
    sendResponse();
    return true;
  }
});
}();
/******/ })()
;
//# sourceMappingURL=data:application/json;charset=utf-8;base64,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QUMsVUFBVXFOLE9BQU8sRUFBRUMsTUFBTSxFQUFFQyxZQUFZLEVBQUU7RUFDNUUsSUFBSUYsT0FBTyxDQUFDbk4sSUFBSSxLQUFLLFdBQVcsRUFBRTtJQUNoQ3VELDBGQUFzQixDQUFDLENBQUM7SUFDeEI4SixZQUFZLENBQUMsQ0FBQztJQUNkLE9BQU8sSUFBSTtFQUNiO0VBQ0EsSUFBSUYsT0FBTyxDQUFDbk4sSUFBSSxLQUFLLE1BQU0sRUFBRTtJQUMzQndMLHVFQUFRLENBQUMyQixPQUFPLENBQUNsTixJQUFJLENBQUM7SUFDdEJvTixZQUFZLENBQUMsQ0FBQztJQUNkLE9BQU8sSUFBSTtFQUNiO0VBQ0EsSUFBSUYsT0FBTyxDQUFDbk4sSUFBSSxLQUFLLFVBQVUsRUFBRTtJQUMvQm1CLHlFQUFPLENBQUNnTSxPQUFPLENBQUNsTixJQUFJLEVBQUVrTixPQUFPLENBQUNyTyxNQUFNLENBQUM7SUFDckN1TyxZQUFZLENBQUMsQ0FBQztJQUNkLE9BQU8sSUFBSTtFQUNiO0FBQ0YsQ0FBQyxDQUFDLEMiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2JhY2tncm91bmQvc3RvcmFnZS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvY2hhdC1ncHQvY29ubmVjdC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvY2hhdC1ncHQvc2hvdy1ib3guanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL3NyYy9lbnRyeS9jb250ZW50L2NoYXRncHQtYm94L2V2ZW50cy5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvY2hhdGdwdC1ib3gvbWFpbi5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvaGlnaGxpZ2h0L2hpZ2hsaWdodC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvbm90ZS1ib3gvZXZlbnRzLmpzIiwid2VicGFjazovL2Jhc2UvLi9zcmMvZW50cnkvY29udGVudC9ub3RlLWJveC9tYWluLmpzIiwid2VicGFjazovL2Jhc2UvLi9zcmMvZW50cnkvY29udGVudC9ub3RlL25vdGUtZGF0YS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvbm90ZS9ub3RlLWhpZ2hsaWdodC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQvbm90ZS9zaG93LW5vdGUuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9hLWNhbGxhYmxlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvYW4tb2JqZWN0LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvYXJyYXktaW5jbHVkZXMuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9hcnJheS1zZXQtbGVuZ3RoLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvY2xhc3NvZi1yYXcuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9jb3B5LWNvbnN0cnVjdG9yLXByb3BlcnRpZXMuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9jcmVhdGUtbm9uLWVudW1lcmFibGUtcHJvcGVydHkuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9jcmVhdGUtcHJvcGVydHktZGVzY3JpcHRvci5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2RlZmluZS1idWlsdC1pbi5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2RlZmluZS1nbG9iYWwtcHJvcGVydHkuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9kZXNjcmlwdG9ycy5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2RvY3VtZW50LWFsbC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2RvY3VtZW50LWNyZWF0ZS1lbGVtZW50LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZG9lcy1ub3QtZXhjZWVkLXNhZmUtaW50ZWdlci5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2VuZ2luZS11c2VyLWFnZW50LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZW5naW5lLXY4LXZlcnNpb24uanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9lbnVtLWJ1Zy1rZXlzLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZXhwb3J0LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZmFpbHMuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9mdW5jdGlvbi1iaW5kLW5hdGl2ZS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2Z1bmN0aW9uLWNhbGwuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9mdW5jdGlvbi1uYW1lLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZnVuY3Rpb24tdW5jdXJyeS10aGlzLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZ2V0LWJ1aWx0LWluLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvZ2V0LW1ldGhvZC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2dsb2JhbC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2hhcy1vd24tcHJvcGVydHkuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9oaWRkZW4ta2V5cy5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2llOC1kb20tZGVmaW5lLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvaW5kZXhlZC1vYmplY3QuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9pbnNwZWN0LXNvdXJjZS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2ludGVybmFsLXN0YXRlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvaXMtYXJyYXkuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9pcy1jYWxsYWJsZS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2lzLWZvcmNlZC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2lzLW51bGwtb3ItdW5kZWZpbmVkLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvaXMtb2JqZWN0LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvaXMtcHVyZS5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2lzLXN5bWJvbC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL2xlbmd0aC1vZi1hcnJheS1saWtlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvbWFrZS1idWlsdC1pbi5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL21hdGgtdHJ1bmMuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9vYmplY3QtZGVmaW5lLXByb3BlcnR5LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvb2JqZWN0LWdldC1vd24tcHJvcGVydHktZGVzY3JpcHRvci5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL29iamVjdC1nZXQtb3duLXByb3BlcnR5LW5hbWVzLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvb2JqZWN0LWdldC1vd24tcHJvcGVydHktc3ltYm9scy5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL29iamVjdC1pcy1wcm90b3R5cGUtb2YuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9vYmplY3Qta2V5cy1pbnRlcm5hbC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL29iamVjdC1wcm9wZXJ0eS1pcy1lbnVtZXJhYmxlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvb3JkaW5hcnktdG8tcHJpbWl0aXZlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvb3duLWtleXMuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9yZXF1aXJlLW9iamVjdC1jb2VyY2libGUuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy9zaGFyZWQta2V5LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvc2hhcmVkLXN0b3JlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvc2hhcmVkLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvc3ltYm9sLWNvbnN0cnVjdG9yLWRldGVjdGlvbi5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL3RvLWFic29sdXRlLWluZGV4LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdG8taW5kZXhlZC1vYmplY3QuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy90by1pbnRlZ2VyLW9yLWluZmluaXR5LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdG8tbGVuZ3RoLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdG8tb2JqZWN0LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdG8tcHJpbWl0aXZlLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdG8tcHJvcGVydHkta2V5LmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdHJ5LXRvLXN0cmluZy5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL3VpZC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvaW50ZXJuYWxzL3VzZS1zeW1ib2wtYXMtdWlkLmpzIiwid2VicGFjazovL2Jhc2UvLi9ub2RlX21vZHVsZXMvY29yZS1qcy9pbnRlcm5hbHMvdjgtcHJvdG90eXBlLWRlZmluZS1idWcuanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy93ZWFrLW1hcC1iYXNpYy1kZXRlY3Rpb24uanMiLCJ3ZWJwYWNrOi8vYmFzZS8uL25vZGVfbW9kdWxlcy9jb3JlLWpzL2ludGVybmFscy93ZWxsLWtub3duLXN5bWJvbC5qcyIsIndlYnBhY2s6Ly9iYXNlLy4vbm9kZV9tb2R1bGVzL2NvcmUtanMvbW9kdWxlcy9lcy5hcnJheS5wdXNoLmpzIiwid2VicGFjazovL2Jhc2Uvd2VicGFjay9ib290c3RyYXAiLCJ3ZWJwYWNrOi8vYmFzZS93ZWJwYWNrL3J1bnRpbWUvY29tcGF0IGdldCBkZWZhdWx0IGV4cG9ydCIsIndlYnBhY2s6Ly9iYXNlL3dlYnBhY2svcnVudGltZS9kZWZpbmUgcHJvcGVydHkgZ2V0dGVycyIsIndlYnBhY2s6Ly9iYXNlL3dlYnBhY2svcnVudGltZS9nbG9iYWwiLCJ3ZWJwYWNrOi8vYmFzZS93ZWJwYWNrL3J1bnRpbWUvaGFzT3duUHJvcGVydHkgc2hvcnRoYW5kIiwid2VicGFjazovL2Jhc2Uvd2VicGFjay9ydW50aW1lL21ha2UgbmFtZXNwYWNlIG9iamVjdCIsIndlYnBhY2s6Ly9iYXNlLy4vc3JjL2VudHJ5L2NvbnRlbnQuanMiXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0IGZ1bmN0aW9uIGdldFN0b3JhZ2Uoa2V5KSB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgIC8vIG1haW4ga2V5XG4gICAgY29uc3Qgc3RvcmFnZUtleSA9IHByb2Nlc3MuZW52LlZVRV9BUFBfU1RPUkFHRTtcbiAgICAvLyBnZXRcbiAgICBjaHJvbWUuc3RvcmFnZS5sb2NhbC5nZXQoW3N0b3JhZ2VLZXldLCAocmVzdWx0KSA9PiB7XG4gICAgICAvLyByZXNwb25zZVxuICAgICAgbGV0IHJlc3BvbnNlID0gbnVsbDtcbiAgICAgIGlmIChyZXN1bHRbc3RvcmFnZUtleV0gJiYgcmVzdWx0W3N0b3JhZ2VLZXldW2tleV0pIHtcbiAgICAgICAgcmVzcG9uc2UgPSByZXN1bHRbc3RvcmFnZUtleV1ba2V5XTtcbiAgICAgIH1cbiAgICAgIHJlc29sdmUocmVzcG9uc2UpO1xuICAgIH0pO1xuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVOb3RlRGF0YShrZXksIHZhbHVlKSB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgIGNvbnN0IHN0b3JhZ2VLZXkgPSBwcm9jZXNzLmVudi5WVUVfQVBQX1NUT1JBR0U7XG4gICAgY2hyb21lLnN0b3JhZ2UubG9jYWwuZ2V0KFtzdG9yYWdlS2V5XSwgKHJlc3VsdCkgPT4ge1xuICAgICAgLy8gbWFpbiBzdG9yYWdlXG4gICAgICBsZXQgc3RvcmFnZSA9IHt9O1xuICAgICAgaWYgKHJlc3VsdFtzdG9yYWdlS2V5XSkge1xuICAgICAgICBzdG9yYWdlID0gcmVzdWx0W3N0b3JhZ2VLZXldO1xuICAgICAgfVxuICAgICAgLy8gZGVmaW5pdGlvbiBkYXRhXG4gICAgICBsZXQgbm90ZURhdGEgPSB7fTtcbiAgICAgIGlmIChzdG9yYWdlW1wibm90ZURhdGFcIl0pIHtcbiAgICAgICAgbm90ZURhdGEgPSBzdG9yYWdlW1wibm90ZURhdGFcIl07XG4gICAgICB9XG4gICAgICBub3RlRGF0YVtrZXldID0gdmFsdWU7XG4gICAgICBzdG9yYWdlW1wibm90ZURhdGFcIl0gPSBub3RlRGF0YTtcbiAgICAgIC8vIHNldCBkYXRhXG4gICAgICBsZXQgc2V0RGF0YSA9IHt9O1xuICAgICAgc2V0RGF0YVtzdG9yYWdlS2V5XSA9IHN0b3JhZ2U7XG4gICAgICBjaHJvbWUuc3RvcmFnZS5sb2NhbC5zZXQoc2V0RGF0YSwgKCkgPT4ge1xuICAgICAgICByZXNvbHZlKCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZWxldGVOb3RlRGF0YShrZXkpIHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgY29uc3Qgc3RvcmFnZUtleSA9IHByb2Nlc3MuZW52LlZVRV9BUFBfU1RPUkFHRTtcbiAgICBjaHJvbWUuc3RvcmFnZS5sb2NhbC5nZXQoW3N0b3JhZ2VLZXldLCAocmVzdWx0KSA9PiB7XG4gICAgICAvLyBtYWluIHN0b3JhZ2VcbiAgICAgIGxldCBzdG9yYWdlID0ge307XG4gICAgICBpZiAocmVzdWx0W3N0b3JhZ2VLZXldKSB7XG4gICAgICAgIHN0b3JhZ2UgPSByZXN1bHRbc3RvcmFnZUtleV07XG4gICAgICB9XG4gICAgICAvLyBkZWZpbml0aW9uIGRhdGFcbiAgICAgIGxldCBub3RlRGF0YSA9IHt9O1xuICAgICAgaWYgKHN0b3JhZ2VbXCJub3RlRGF0YVwiXSkge1xuICAgICAgICBub3RlRGF0YSA9IHN0b3JhZ2VbXCJub3RlRGF0YVwiXTtcbiAgICAgIH1cbiAgICAgIC8vIGRlbGV0ZVxuICAgICAgaWYgKG5vdGVEYXRhW2tleV0pIHtcbiAgICAgICAgZGVsZXRlIG5vdGVEYXRhW2tleV07XG4gICAgICB9XG4gICAgICBzdG9yYWdlW1wibm90ZURhdGFcIl0gPSBub3RlRGF0YTtcbiAgICAgIC8vIHNldCBkYXRhXG4gICAgICBsZXQgc2V0RGF0YSA9IHt9O1xuICAgICAgc2V0RGF0YVtzdG9yYWdlS2V5XSA9IHN0b3JhZ2U7XG4gICAgICBjaHJvbWUuc3RvcmFnZS5sb2NhbC5zZXQoc2V0RGF0YSwgKCkgPT4ge1xuICAgICAgICByZXNvbHZlKCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfSk7XG59XG4iLCJpbXBvcnQgeyBjaGF0R3B0Qm94IH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9jaGF0Z3B0LWJveC9tYWluXCI7XG5pbXBvcnQgeyBzZWxlY3Rpb25UZXh0LCB0eXBlSWQgfSBmcm9tIFwiQC9lbnRyeS9jb250ZW50L2NoYXQtZ3B0L3Nob3ctYm94XCI7XG5cbmxldCBhY2Nlc3NUb2tlbiA9IG51bGw7XG5sZXQgY29udmVyc2F0aW9uSWQgPSBudWxsO1xubGV0IHBhcmVudE1lc3NhZ2VJZCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBjb25uZWN0VG9CYWNrZ3JvdW5kKCkge1xuICAvLyBzaG93ICYgaGlkZVxuICBjaGF0R3B0Qm94LnNob3coKTtcbiAgY2hhdEdwdEJveC5oaWRlRXJyb3IoKTtcbiAgY2hhdEdwdEJveC5zaG93TG9hZGVyKCk7XG4gIGNoYXRHcHRCb3guaGlkZU5vdGljZSgpO1xuICBjaGF0R3B0Qm94LmhpZGVUcnlBZ2FpbkJ0bigpO1xuICBjaGF0R3B0Qm94LmhpZGVDb250ZW50KCk7XG4gIC8vIGNyZWF0ZSBwb3J0XG4gIGNvbnN0IHBvcnQgPSBjaHJvbWUucnVudGltZS5jb25uZWN0KHsgbmFtZTogXCJjaGF0LWdwdFwiIH0pO1xuICAvLyBvbiBtZXNzYWdlXG4gIHBvcnQub25NZXNzYWdlLmFkZExpc3RlbmVyKGZ1bmN0aW9uIChtc2cpIHtcbiAgICBpZiAobXNnLnR5cGUgPT09IFwiZ2V0LWFjY2Vzcy10b2tlblwiKSB7XG4gICAgICAvLyBjaGVjayBhY2Nlc3MgdG9rZW5cbiAgICAgIGlmICghbXNnLmRhdGEuYWNjZXNzVG9rZW4pIHtcbiAgICAgICAgYWNjZXNzVG9rZW4gPSBudWxsO1xuICAgICAgICBjaGF0R3B0Qm94LmhpZGVMb2FkZXIoKTtcbiAgICAgICAgY2hhdEdwdEJveC5zaG93Tm90aWNlKCk7XG4gICAgICAgIGNoYXRHcHRCb3guc2hvd1RyeUFnYWluQnRuKCk7XG4gICAgICAgIHBvcnQuZGlzY29ubmVjdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBnZXQgY29udmVyc2F0aW9uXG4gICAgICBhY2Nlc3NUb2tlbiA9IG1zZy5kYXRhLmFjY2Vzc1Rva2VuO1xuICAgICAgZ2V0Q29udmVyc2F0aW9uKHBvcnQpO1xuICAgIH1cbiAgICAvLyBjb252ZXJzYXRpb24gY29ubmVjdGlvblxuICAgIGlmIChtc2cudHlwZSA9PT0gXCJjb252ZXJzYXRpb25cIikge1xuICAgICAgLy8gY2hlY2sgZXJyb3JcbiAgICAgIGlmIChtc2cuZXJyb3IpIHtcbiAgICAgICAgY29uc29sZS5sb2cobXNnLmVycm9yKTtcbiAgICAgICAgLy8gY2xlYXIgYWNjZXNzIHRva2VuXG4gICAgICAgIGFjY2Vzc1Rva2VuID0gbnVsbDtcbiAgICAgICAgLy8gaGlkZSAmIHNob3dcbiAgICAgICAgY2hhdEdwdEJveC5oaWRlTG9hZGVyKCk7XG4gICAgICAgIGNoYXRHcHRCb3guc2hvd1RyeUFnYWluQnRuKCk7XG4gICAgICAgIC8vIHNob3cgZXJyb3IgbWVzc2FnZVxuICAgICAgICBjaGF0R3B0Qm94LnNob3dFcnJvcihtc2cuZXJyb3IpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBjaGVjayBkb25lXG4gICAgICBpZiAobXNnLmRvbmUpIHtcbiAgICAgICAgY2hhdEdwdEJveC5oaWRlTG9hZGVyKCk7XG4gICAgICAgIHBvcnQuZGlzY29ubmVjdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBjaGVjayB0ZXh0XG4gICAgICBpZiAoIW1zZy50ZXh0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIC8vIGhpZGUgbG9hZGVyICYgc2V0IGNvbnRlbnRcbiAgICAgIGNoYXRHcHRCb3guaGlkZUxvYWRlcigpO1xuICAgICAgY2hhdEdwdEJveC5zaG93Q29udGVudCgpO1xuICAgICAgY2hhdEdwdEJveC5jb250ZW50RWwudGV4dENvbnRlbnQgPSBtc2cudGV4dDtcbiAgICAgIC8vIHNldCBjb252ZXJzYXRpb25JZCAmIHBhcmVudE1lc3NhZ2VJZFxuICAgICAgaWYgKGNvbnZlcnNhdGlvbklkICE9PSBtc2cuY29udmVyc2F0aW9uSWQpIHtcbiAgICAgICAgY29udmVyc2F0aW9uSWQgPSBtc2cuY29udmVyc2F0aW9uSWQ7XG4gICAgICB9XG4gICAgICBpZiAocGFyZW50TWVzc2FnZUlkICE9PSBtc2cuaWQpIHtcbiAgICAgICAgcGFyZW50TWVzc2FnZUlkID0gbXNnLmlkO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG4gIC8vIGdldCBhY2Nlc3MgdG9rZW5cbiAgaWYgKCFhY2Nlc3NUb2tlbikge1xuICAgIHBvcnQucG9zdE1lc3NhZ2UoeyB0eXBlOiBcImdldC1hY2Nlc3MtdG9rZW5cIiB9KTtcbiAgICByZXR1cm47XG4gIH1cbiAgZ2V0Q29udmVyc2F0aW9uKHBvcnQpO1xufVxuXG5mdW5jdGlvbiBnZXRDb252ZXJzYXRpb24ocG9ydCkge1xuICBwb3J0LnBvc3RNZXNzYWdlKHtcbiAgICB0eXBlSWQ6IHR5cGVJZCxcbiAgICB0eXBlOiBcImNvbnZlcnNhdGlvblwiLFxuICAgIGFjY2Vzc1Rva2VuOiBhY2Nlc3NUb2tlbixcbiAgICBjb252ZXJzYXRpb25JZDogY29udmVyc2F0aW9uSWQsXG4gICAgcGFyZW50TWVzc2FnZUlkOiBwYXJlbnRNZXNzYWdlSWQsXG4gICAgbWVzc2FnZTogc2VsZWN0aW9uVGV4dCxcbiAgfSk7XG59XG4iLCJpbXBvcnQgeyBjb25uZWN0VG9CYWNrZ3JvdW5kIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9jaGF0LWdwdC9jb25uZWN0XCI7XG5cbmV4cG9ydCBsZXQgc2VsZWN0aW9uVGV4dCA9IG51bGw7XG5leHBvcnQgbGV0IHR5cGVJZCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzaG93Qm94KGRhdGEsIGRhdGFUeXBlSWQpIHtcbiAgY29uc29sZS5sb2coXCJkYXRhXCIsIGRhdGEsIGRhdGFUeXBlSWQpO1xuICB0eXBlSWQgPSBkYXRhVHlwZUlkO1xuICBzZWxlY3Rpb25UZXh0ID0gZGF0YS5zZWxlY3Rpb25UZXh0O1xuICAvLyBjb25uZWN0XG4gIGNvbm5lY3RUb0JhY2tncm91bmQoKTtcbn1cbiIsImltcG9ydCB7IGNoYXRHcHRCb3ggfSBmcm9tIFwiQC9lbnRyeS9jb250ZW50L2NoYXRncHQtYm94L21haW5cIjtcbmltcG9ydCB7IGNvbm5lY3RUb0JhY2tncm91bmQgfSBmcm9tIFwiQC9lbnRyeS9jb250ZW50L2NoYXQtZ3B0L2Nvbm5lY3RcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldENoYXRHcHRCb3hFdmVudHMoKSB7XG4gIC8vIGNsb3NlXG4gIGNoYXRHcHRCb3guY2xvc2VFbC5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgKCkgPT4ge1xuICAgIGNoYXRHcHRCb3guaGlkZSgpO1xuICB9KTtcbiAgLy8gdHJ5IGFnYWluXG4gIGNoYXRHcHRCb3gudHJ5QWdhaW5CdG4uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsICgpID0+IHtcbiAgICBjb25uZWN0VG9CYWNrZ3JvdW5kKCk7XG4gIH0pO1xufVxuIiwiaW1wb3J0IHsgc2V0Q2hhdEdwdEJveEV2ZW50cyB9IGZyb20gXCJAL2VudHJ5L2NvbnRlbnQvY2hhdGdwdC1ib3gvZXZlbnRzXCI7XG5cbmV4cG9ydCBsZXQgY2hhdEdwdEJveCA9IHtcbiAgaWQ6IFwidmwtbWFpblwiLFxuICBjbGFzc05hbWU6IFwidmwtZ3B0LW1haW5cIixcbiAgaGlkZUNsYXNzOiBcInZsLWhpZGVcIixcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBjcmVhdGVDaGF0R3B0Qm94SHRtbCgpIHtcbiAgY29uc3QgaHRtbCA9IGF3YWl0IGdldENoYXRHcHRCb3hIdG1sKCk7XG4gIC8vIENvbnRhaW5lclxuICBjb25zdCBtYWluID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcImRpdlwiKTtcbiAgbWFpbi5pZCA9IGNoYXRHcHRCb3guaWQ7XG4gIC8vIG1haW4uY2xhc3NOYW1lID0gW2NoYXRHcHRCb3guY2xhc3NOYW1lXS5qb2luKFwiIFwiKTtcbiAgbWFpbi5jbGFzc05hbWUgPSBbY2hhdEdwdEJveC5jbGFzc05hbWUsIGNoYXRHcHRCb3guaGlkZUNsYXNzXS5qb2luKFwiIFwiKTtcbiAgbWFpbi5pbm5lckhUTUwgPSBodG1sLnRvU3RyaW5nKCk7XG4gIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQobWFpbik7XG4gIC8vIHNldCBib3ggaHRtbCBlbGVtZW50XG4gIHNldENoYXRHcHRCb3hFbGVtZW50KG1haW4pO1xuICAvLyBzZXQgZnVuY3Rpb25zXG4gIHNldENoYXRHcHRCb3hGbigpO1xuICAvLyBzZXQgZXZlbnRzXG4gIHNldENoYXRHcHRCb3hFdmVudHMoKTtcbn1cblxuZnVuY3Rpb24gZ2V0Q2hhdEdwdEJveEh0bWwoKSB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgIGZldGNoKGNocm9tZS5ydW50aW1lLmdldFVSTChcImh0bWwvY2hhdC1ncHQtYm94Lmh0bWxcIiksIHtcbiAgICAgIG1ldGhvZDogXCJHRVRcIixcbiAgICB9KVxuICAgICAgLnRoZW4oZnVuY3Rpb24gKHJlc3BvbnNlKSB7XG4gICAgICAgIHJldHVybiByZXNwb25zZS50ZXh0KCk7XG4gICAgICB9KVxuICAgICAgLnRoZW4oZnVuY3Rpb24gKGRhdGEpIHtcbiAgICAgICAgcmVzb2x2ZShkYXRhKTtcbiAgICAgIH0pXG4gICAgICAuY2F0Y2goZnVuY3Rpb24gKGUpIHtcbiAgICAgICAgY29uc29sZS5sb2coZSk7XG4gICAgICB9KTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHNldENoYXRHcHRCb3hFbGVtZW50KG1haW4pIHtcbiAgY2hhdEdwdEJveC5tYWluID0gbWFpbjtcbiAgY2hhdEdwdEJveC5jbG9zZUVsID0gbWFpbi5xdWVyeVNlbGVjdG9yKFwiLnZsLWNsb3NlXCIpO1xuICBjaGF0R3B0Qm94LmVycm9yRWwgPSBtYWluLnF1ZXJ5U2VsZWN0b3IoXCIuZXJyb3ItY29udGFpbmVyXCIpO1xuICBjaGF0R3B0Qm94Lm5vdGljZSA9IG1haW4ucXVlcnlTZWxlY3RvcihcIi5ub3RpY2UtY29udGFpbmVyXCIpO1xuICBjaGF0R3B0Qm94LmxvYWRlciA9IG1haW4ucXVlcnlTZWxlY3RvcihcIi5sb2FkZXItY29udGFpbmVyXCIpO1xuICBjaGF0R3B0Qm94LnRyeUFnYWluQnRuID0gbWFpbi5xdWVyeVNlbGVjdG9yKFwiLnRyeS1hZ2FpblwiKTtcbiAgY2hhdEdwdEJveC5jb250ZW50RWwgPSBtYWluLnF1ZXJ5U2VsZWN0b3IoXCIuY2hhdC1jb250ZW50XCIpO1xufVxuXG5mdW5jdGlvbiBzZXRDaGF0R3B0Qm94Rm4oKSB7XG4gIGNoYXRHcHRCb3guc2hvdyA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94Lm1haW4uY2xhc3NMaXN0LnJlbW92ZShjaGF0R3B0Qm94LmhpZGVDbGFzcyk7XG4gIH07XG4gIGNoYXRHcHRCb3guaGlkZSA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94Lm1haW4uY2xhc3NMaXN0LmFkZChjaGF0R3B0Qm94LmhpZGVDbGFzcyk7XG4gIH07XG4gIC8vIHNob3cgJiBoaWRlXG4gIGNoYXRHcHRCb3guc2hvd0Vycm9yID0gZnVuY3Rpb24gKGVycm9yKSB7XG4gICAgY2hhdEdwdEJveC5lcnJvckVsLnRleHRDb250ZW50ID0gZXJyb3I7XG4gICAgY2hhdEdwdEJveC5lcnJvckVsLmNsYXNzTGlzdC5yZW1vdmUoY2hhdEdwdEJveC5oaWRlQ2xhc3MpO1xuICB9O1xuICBjaGF0R3B0Qm94LmhpZGVFcnJvciA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94LmVycm9yRWwuY2xhc3NMaXN0LmFkZChjaGF0R3B0Qm94LmhpZGVDbGFzcyk7XG4gIH07XG4gIGNoYXRHcHRCb3guc2hvd05vdGljZSA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94Lm5vdGljZS5jbGFzc0xpc3QucmVtb3ZlKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbiAgY2hhdEdwdEJveC5oaWRlTm90aWNlID0gZnVuY3Rpb24gKCkge1xuICAgIGNoYXRHcHRCb3gubm90aWNlLmNsYXNzTGlzdC5hZGQoY2hhdEdwdEJveC5oaWRlQ2xhc3MpO1xuICB9O1xuICBjaGF0R3B0Qm94LnNob3dMb2FkZXIgPSBmdW5jdGlvbiAoKSB7XG4gICAgY2hhdEdwdEJveC5sb2FkZXIuY2xhc3NMaXN0LnJlbW92ZShjaGF0R3B0Qm94LmhpZGVDbGFzcyk7XG4gIH07XG4gIGNoYXRHcHRCb3guaGlkZUxvYWRlciA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94LmxvYWRlci5jbGFzc0xpc3QuYWRkKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbiAgY2hhdEdwdEJveC5zaG93VHJ5QWdhaW5CdG4gPSBmdW5jdGlvbiAoKSB7XG4gICAgY2hhdEdwdEJveC50cnlBZ2FpbkJ0bi5jbGFzc0xpc3QucmVtb3ZlKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbiAgY2hhdEdwdEJveC5oaWRlVHJ5QWdhaW5CdG4gPSBmdW5jdGlvbiAoKSB7XG4gICAgY2hhdEdwdEJveC50cnlBZ2FpbkJ0bi5jbGFzc0xpc3QuYWRkKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbiAgY2hhdEdwdEJveC5zaG93Q29udGVudCA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94LmNvbnRlbnRFbC5jbGFzc0xpc3QucmVtb3ZlKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbiAgY2hhdEdwdEJveC5oaWRlQ29udGVudCA9IGZ1bmN0aW9uICgpIHtcbiAgICBjaGF0R3B0Qm94LmNvbnRlbnRFbC5jbGFzc0xpc3QuYWRkKGNoYXRHcHRCb3guaGlkZUNsYXNzKTtcbiAgfTtcbn1cbiIsImNvbnN0IGhpZ2hsaWdodENsYXNzID0gXCJ2bC1oaWdobGlnaHRcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIGhpZ2hsaWdodFNlbGVjdGlvblRleHQoKSB7XG4gIC8vIHNlbGVjdGlvblxuICBjb25zdCBzZWxlY3Rpb24gPSB3aW5kb3cuZ2V0U2VsZWN0aW9uKCk7XG4gIGNvbnN0IHNlbGVjdGVkVGV4dCA9IHNlbGVjdGlvbi50b1N0cmluZygpO1xuICAvLyBjaGVjayBzZWxlY3Rpb25cbiAgaWYgKCFzZWxlY3RlZFRleHQpIHtcbiAgICByZXR1cm47XG4gIH1cbiAgLy8gdW4gaGlnaGxpZ2h0XG4gIGxldCB1bkhpZ2hsaWdodCA9IG51bGw7XG4gIC8vIHJhbmdlXG4gIGNvbnN0IHJhbmdlID0gc2VsZWN0aW9uLmdldFJhbmdlQXQoMCk7XG4gIC8vIGJvdW5kaW5nXG4gIGNvbnN0IHJCID0gcmFuZ2UuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gIC8vIGhpZ2hsaWdodHNcbiAgY29uc3QgaGlnaGxpZ2h0cyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoYC4ke2hpZ2hsaWdodENsYXNzfWApO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGhpZ2hsaWdodHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBoQiA9IGhpZ2hsaWdodHNbaV0uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKFxuICAgICAgckIudG9wID09PSBoQi50b3AgJiZcbiAgICAgIHJCLmxlZnQgPT09IGhCLmxlZnQgJiZcbiAgICAgIHJCLnJpZ2h0ID09PSBoQi5yaWdodCAmJlxuICAgICAgckIuYm90dG9tID09PSBoQi5ib3R0b21cbiAgICApIHtcbiAgICAgIHVuSGlnaGxpZ2h0ID0gaGlnaGxpZ2h0c1tpXTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuICAvLyB1biBoaWdobGlnaHRcbiAgaWYgKHVuSGlnaGxpZ2h0KSB7XG4gICAgdW5IaWdobGlnaHQuY2xhc3NMaXN0LnJlbW92ZShoaWdobGlnaHRDbGFzcyk7XG4gICAgY29uc3QgY2hpbGQgPSB1bkhpZ2hsaWdodC5xdWVyeVNlbGVjdG9yQWxsKGAuJHtoaWdobGlnaHRDbGFzc31gKTtcbiAgICBjaGlsZC5mb3JFYWNoKChpdGVtKSA9PiB7XG4gICAgICBpdGVtLmNsYXNzTGlzdC5yZW1vdmUoaGlnaGxpZ2h0Q2xhc3MpO1xuICAgIH0pO1xuICAgIHJldHVybjtcbiAgfVxuICAvLyBjcmVhdGUgc3BhbiBlbGVtZW50XG4gIGNvbnN0IHNwYW5FbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcInNwYW5cIik7XG4gIHNwYW5FbGVtZW50LmNsYXNzTmFtZSA9IGhpZ2hsaWdodENsYXNzO1xuICAvLyBDb3B5IHRoZSBDU1MgcHJvcGVydGllcyBvZiB0aGUgaGlnaGxpZ2h0ZWQgdGV4dCBpbnRvIHRoZSBzcGFuXG4gIGNvbnN0IGNsb25lZFJhbmdlID0gcmFuZ2UuY2xvbmVDb250ZW50cygpO1xuICBzcGFuRWxlbWVudC5hcHBlbmRDaGlsZChjbG9uZWRSYW5nZSk7XG4gIC8vIGNoZWNrIGhpZ2hsaWdodGVkXG4gIC8vIGlmIChyYW5nZS5jb21tb25BbmNlc3RvckNvbnRhaW5lci5ub2RlVHlwZSA9PT0gTm9kZS5FTEVNRU5UX05PREUpIHtcbiAgLy8gICAvLyBjbG9uZVxuICAvLyAgIGNvbnN0IGNsb25lQ29udGVudHMgPSByYW5nZS5jbG9uZUNvbnRlbnRzKCk7XG4gIC8vICAgY29uc3QgaGlnaGxpZ2h0ZWQgPSBjbG9uZUNvbnRlbnRzLnF1ZXJ5U2VsZWN0b3IoYC4ke2hpZ2hsaWdodENsYXNzfWApO1xuICAvLyAgIC8vIGNoZWNrIGhpZ2hsaWdodGVkXG4gIC8vICAgaWYgKGhpZ2hsaWdodGVkKSB7XG4gIC8vICAgICBjb25zdCB0ZXh0Q29udGVudCA9IGhpZ2hsaWdodGVkLnRleHRDb250ZW50O1xuICAvLyAgICAgLy8gY2hlY2sgc2VsZWN0ZWQgdGV4dFxuICAvLyAgICAgaWYgKHRleHRDb250ZW50ID09PSBzZWxlY3RlZFRleHQpIHtcbiAgLy8gICAgICAgLy8gcmVtb3ZlIGhpZ2hsaWdodGVkXG4gIC8vICAgICAgIC8vIGNvbnN0IHRleHROb2RlID0gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoY2xvbmVDb250ZW50cy50ZXh0Q29udGVudCk7XG4gIC8vICAgICAgIC8vIHJhbmdlLmRlbGV0ZUNvbnRlbnRzKCk7XG4gIC8vICAgICAgIC8vIHJhbmdlLmluc2VydE5vZGUodGV4dE5vZGUpO1xuICAvLyAgICAgICByZXR1cm47XG4gIC8vICAgICB9XG4gIC8vICAgfVxuICAvLyB9XG4gIC8vIGRlbGV0ZUNvbnRlbnRzICYgaW5zZXJ0Tm9kZVxuICByYW5nZS5kZWxldGVDb250ZW50cygpO1xuICByYW5nZS5pbnNlcnROb2RlKHNwYW5FbGVtZW50KTtcbiAgLy8gcmVtb3ZlIGJsYWNrZW5pbmcgYWZ0ZXIgYXBwbHlpbmdcbiAgLy8gc2VsZWN0aW9uLnJlbW92ZUFsbFJhbmdlcygpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGlnaGxpZ2h0U2hvcnRjdXQoKSB7XG4gIGRvY3VtZW50LmJvZHkuYWRkRXZlbnRMaXN0ZW5lcihcImtleXVwXCIsIGZ1bmN0aW9uIChldnQpIHtcbiAgICBpZiAoZXZ0LmtleSAhPT0gXCJoXCIpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaGlnaGxpZ2h0U2VsZWN0aW9uVGV4dCgpO1xuICB9KTtcbn1cblxuLy8gZnVuY3Rpb24gY29udGFpbnMoc2VsZWN0b3IsIHRleHQpIHtcbi8vICAgY29uc3QgZWxlbWVudHMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKHNlbGVjdG9yKTtcbi8vICAgcmV0dXJuIFtdLmZpbHRlci5jYWxsKGVsZW1lbnRzLCBmdW5jdGlvbiAoZWxlbWVudCkge1xuLy8gICAgIHJldHVybiBSZWdFeHAodGV4dCkudGVzdChlbGVtZW50LnRleHRDb250ZW50KTtcbi8vICAgfSk7XG4vLyB9XG4iLCJpbXBvcnQgeyBib3hIdG1sIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9ub3RlLWJveC9tYWluXCI7XG5pbXBvcnQgeyBkZWxldGVOb3RlRGF0YSwgc2F2ZU5vdGVEYXRhIH0gZnJvbSBcIkAvZW50cnkvYmFja2dyb3VuZC9zdG9yYWdlXCI7XG5pbXBvcnQgeyByZWZyZXNoSGlnaGxpZ2h0Tm90ZXMgfSBmcm9tIFwiQC9lbnRyeS9jb250ZW50L25vdGUvbm90ZS1oaWdobGlnaHRcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEJveEh0bWxFdmVudHMoKSB7XG4gIC8vIGNsb3NlXG4gIGJveEh0bWwuY2xvc2VFbC5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgKCkgPT4ge1xuICAgIGJveEh0bWwuaGlkZSgpO1xuICB9KTtcbiAgLy8gc2F2ZVxuICBib3hIdG1sLnNhdmVFbC5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgYXN5bmMgKCkgPT4ge1xuICAgIGNvbnN0IHRpdGxlID0gYm94SHRtbC50aXRsZUVsLnRleHRDb250ZW50LnRyaW0oKTtcbiAgICBjb25zdCBpbnB1dCA9IGJveEh0bWwuaW5wdXRFbC52YWx1ZS50cmltKCk7XG4gICAgaWYgKCFpbnB1dCkge1xuICAgICAgYWxlcnQoXCJOb3RlcyBjYW5ub3QgYmUgbGVmdCBibGFuayFcIik7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIHNhdmUgdG8gc3RvcmFnZVxuICAgIGF3YWl0IHNhdmVOb3RlRGF0YSh0aXRsZS50b0xvd2VyQ2FzZSgpLCBpbnB1dCk7XG4gICAgLy8gaGlkZVxuICAgIGJveEh0bWwuaGlkZUlucHV0KCk7XG4gICAgYm94SHRtbC5oaWRlRGVsZXRlQnRuKCk7XG4gICAgLy8gbWVzc2FnZVxuICAgIGJveEh0bWwuc2V0TWVzc2FnZShcIk5vdGVzIHNhdmVkIHN1Y2Nlc3NmdWxseSFcIik7XG4gICAgYm94SHRtbC5zaG93TWVzc2FnZSgpO1xuICAgIC8vIGhpZGUgYnV0dG9uc1xuICAgIGJveEh0bWwuaGlkZVNhdmVCdG4oKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGJveEh0bWwuaGlkZSgpO1xuICAgICAgcmVmcmVzaEhpZ2hsaWdodE5vdGVzKCk7XG4gICAgfSwgMTIwMCk7XG4gIH0pO1xuICAvLyBlZGl0XG4gIGJveEh0bWwuZWRpdEVsLmFkZEV2ZW50TGlzdGVuZXIoXCJjbGlja1wiLCAoKSA9PiB7XG4gICAgLy8gaGlkZVxuICAgIGJveEh0bWwuaGlkZUNvbnRlbnQoKTtcbiAgICBib3hIdG1sLmhpZGVFZGl0QnRuKCk7XG4gICAgLy8gc2hvd1xuICAgIGJveEh0bWwuc2hvd0lucHV0KCk7XG4gICAgYm94SHRtbC5zaG93U2F2ZUJ0bigpO1xuICAgIC8vIGlucHV0IHZhbHVlXG4gICAgYm94SHRtbC5pbnB1dEVsLnZhbHVlID0gYm94SHRtbC5jb250ZW50RWwudGV4dENvbnRlbnQ7XG4gIH0pO1xuICAvLyBkZWxldGVcbiAgYm94SHRtbC5kZWxldGVFbC5hZGRFdmVudExpc3RlbmVyKFwiY2xpY2tcIiwgYXN5bmMgKCkgPT4ge1xuICAgIGNvbnN0IHRpdGxlID0gYm94SHRtbC50aXRsZUVsLnRleHRDb250ZW50LnRyaW0oKTtcbiAgICAvLyBzYXZlIHRvIHN0b3JhZ2VcbiAgICBhd2FpdCBkZWxldGVOb3RlRGF0YSh0aXRsZS50b0xvd2VyQ2FzZSgpKTtcbiAgICAvLyBoaWRlXG4gICAgYm94SHRtbC5oaWRlU2F2ZUJ0bigpO1xuICAgIGJveEh0bWwuaGlkZUVkaXRCdG4oKTtcbiAgICBib3hIdG1sLmhpZGVEZWxldGVCdG4oKTtcbiAgICAvLyBtZXNzYWdlXG4gICAgYm94SHRtbC5zZXRNZXNzYWdlKFwiTm90ZSByZW1vdmVkIVwiKTtcbiAgICBib3hIdG1sLnNob3dNZXNzYWdlKCk7XG4gICAgLy8gaGlkZSBidXR0b25zXG4gICAgYm94SHRtbC5oaWRlU2F2ZUJ0bigpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgYm94SHRtbC5oaWRlKCk7XG4gICAgICByZWZyZXNoSGlnaGxpZ2h0Tm90ZXMoKTtcbiAgICB9LCAxMjAwKTtcbiAgfSk7XG59XG4iLCJpbXBvcnQgeyBzZXRCb3hIdG1sRXZlbnRzIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9ub3RlLWJveC9ldmVudHNcIjtcblxuZXhwb3J0IGxldCBib3hIdG1sID0ge1xuICBpZDogXCJ2bC1tYWluXCIsXG4gIHdpZHRoOiAzMDAsXG4gIGhpZGVDbGFzczogXCJ2bC1oaWRlXCIsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY3JlYXRlTm90ZUJveEh0bWwoKSB7XG4gIGNvbnN0IGh0bWwgPSBhd2FpdCBnZXRCb3hIdG1sKCk7XG4gIC8vIENvbnRhaW5lclxuICBjb25zdCBtYWluID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcImRpdlwiKTtcbiAgbWFpbi5pZCA9IGJveEh0bWwuaWQ7XG4gIG1haW4uY2xhc3NOYW1lID0gYm94SHRtbC5oaWRlQ2xhc3M7XG4gIG1haW4uaW5uZXJIVE1MID0gaHRtbC50b1N0cmluZygpO1xuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKG1haW4pO1xuICAvLyBzZXQgYm94IGh0bWwgZWxlbWVudFxuICBzZXRCb3hIdG1sRWxlbWVudChtYWluKTtcbiAgLy8gc2V0IGZ1bmN0aW9uc1xuICBzZXRTaG93Qm94SHRtbEZuKCk7XG4gIC8vIHNldCBldmVudHNcbiAgc2V0Qm94SHRtbEV2ZW50cygpO1xufVxuXG5mdW5jdGlvbiBnZXRCb3hIdG1sKCkge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBmZXRjaChjaHJvbWUucnVudGltZS5nZXRVUkwoXCJodG1sL25vdGUtYm94Lmh0bWxcIiksIHtcbiAgICAgIG1ldGhvZDogXCJHRVRcIixcbiAgICB9KVxuICAgICAgLnRoZW4oZnVuY3Rpb24gKHJlc3BvbnNlKSB7XG4gICAgICAgIHJldHVybiByZXNwb25zZS50ZXh0KCk7XG4gICAgICB9KVxuICAgICAgLnRoZW4oZnVuY3Rpb24gKGRhdGEpIHtcbiAgICAgICAgcmVzb2x2ZShkYXRhKTtcbiAgICAgIH0pXG4gICAgICAuY2F0Y2goZnVuY3Rpb24gKGUpIHtcbiAgICAgICAgY29uc29sZS5sb2coZSk7XG4gICAgICB9KTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHNldEJveEh0bWxFbGVtZW50KG1haW4pIHtcbiAgYm94SHRtbC5tYWluID0gbWFpbjtcbiAgYm94SHRtbC5oZWlnaHQgPSBib3hIdG1sLm1haW4ub2Zmc2V0SGVpZ2h0O1xuICBib3hIdG1sLnRpdGxlRWwgPSBtYWluLnF1ZXJ5U2VsZWN0b3IoXCIudmwtdGl0bGVcIik7XG4gIGJveEh0bWwubWVzc2FnZUVsID0gbWFpbi5xdWVyeVNlbGVjdG9yKFwiLnZsLW1lc3NhZ2VcIik7XG4gIGJveEh0bWwuaW5wdXRFbCA9IG1haW4ucXVlcnlTZWxlY3RvcihcIi52bC1pbnB1dFwiKTtcbiAgYm94SHRtbC5jb250ZW50RWwgPSBtYWluLnF1ZXJ5U2VsZWN0b3IoXCIudmwtY29udGVudFwiKTtcbiAgYm94SHRtbC5jbG9zZUVsID0gbWFpbi5xdWVyeVNlbGVjdG9yKFwiLnZsLWNsb3NlXCIpO1xuICBib3hIdG1sLnNhdmVFbCA9IG1haW4ucXVlcnlTZWxlY3RvcihcIi52bC1zYXZlXCIpO1xuICBib3hIdG1sLmVkaXRFbCA9IG1haW4ucXVlcnlTZWxlY3RvcihcIi52bC1lZGl0XCIpO1xuICBib3hIdG1sLmRlbGV0ZUVsID0gbWFpbi5xdWVyeVNlbGVjdG9yKFwiLnZsLWRlbGV0ZVwiKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldEJveEh0bWxQb3NpdGlvbihzdHlsZSkge1xuICBib3hIdG1sLm1haW4uc2V0QXR0cmlidXRlKFwic3R5bGVcIiwgc3R5bGUpO1xufVxuXG5mdW5jdGlvbiBzZXRTaG93Qm94SHRtbEZuKCkge1xuICBib3hIdG1sLnNob3cgPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5tYWluLmNsYXNzTGlzdC5yZW1vdmUoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICAgIGJveEh0bWwuaGVhZGVyUmVmcmVzaCgpO1xuICAgIGlmICghYm94SHRtbC5pbnB1dEVsLmNsYXNzTGlzdC5jb250YWlucyhib3hIdG1sLmhpZGVDbGFzcykpIHtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBib3hIdG1sLmlucHV0RWwuZm9jdXMoKTtcbiAgICAgIH0sIDEwMCk7XG4gICAgfVxuICB9O1xuICBib3hIdG1sLmhpZGUgPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5tYWluLmNsYXNzTGlzdC5hZGQoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLmhlYWRlclJlZnJlc2ggPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5oZWlnaHQgPSBib3hIdG1sLm1haW4ub2Zmc2V0SGVpZ2h0O1xuICB9O1xuICAvLyBzZXRcbiAgYm94SHRtbC5zZXRUaXRsZSA9IGZ1bmN0aW9uICh0aXRsZSkge1xuICAgIGJveEh0bWwudGl0bGVFbC50ZXh0Q29udGVudCA9IHRpdGxlO1xuICB9O1xuICBib3hIdG1sLnNldE1lc3NhZ2UgPSBmdW5jdGlvbiAodGV4dCkge1xuICAgIGJveEh0bWwubWVzc2FnZUVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgfTtcbiAgYm94SHRtbC5zZXRDb250ZW50ID0gZnVuY3Rpb24gKHRleHQpIHtcbiAgICBib3hIdG1sLmNvbnRlbnRFbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gIH07XG4gIC8vIHNob3cgJiBoaWRlXG4gIGJveEh0bWwuc2hvd01lc3NhZ2UgPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5tZXNzYWdlRWwuY2xhc3NMaXN0LnJlbW92ZShib3hIdG1sLmhpZGVDbGFzcyk7XG4gIH07XG4gIGJveEh0bWwuaGlkZU1lc3NhZ2UgPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5tZXNzYWdlRWwuY2xhc3NMaXN0LmFkZChib3hIdG1sLmhpZGVDbGFzcyk7XG4gIH07XG4gIGJveEh0bWwuc2hvd0lucHV0ID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuaW5wdXRFbC5jbGFzc0xpc3QucmVtb3ZlKGJveEh0bWwuaGlkZUNsYXNzKTtcbiAgfTtcbiAgYm94SHRtbC5oaWRlSW5wdXQgPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5pbnB1dEVsLmNsYXNzTGlzdC5hZGQoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLnNob3dDb250ZW50ID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuY29udGVudEVsLmNsYXNzTGlzdC5yZW1vdmUoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLmhpZGVDb250ZW50ID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuY29udGVudEVsLmNsYXNzTGlzdC5hZGQoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLnNob3dTYXZlQnRuID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuc2F2ZUVsLmNsYXNzTGlzdC5yZW1vdmUoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLmhpZGVTYXZlQnRuID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuc2F2ZUVsLmNsYXNzTGlzdC5hZGQoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLnNob3dFZGl0QnRuID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuZWRpdEVsLmNsYXNzTGlzdC5yZW1vdmUoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLmhpZGVFZGl0QnRuID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuZWRpdEVsLmNsYXNzTGlzdC5hZGQoYm94SHRtbC5oaWRlQ2xhc3MpO1xuICB9O1xuICBib3hIdG1sLnNob3dEZWxldGVCdG4gPSBmdW5jdGlvbiAoKSB7XG4gICAgYm94SHRtbC5kZWxldGVFbC5jbGFzc0xpc3QucmVtb3ZlKGJveEh0bWwuaGlkZUNsYXNzKTtcbiAgfTtcbiAgYm94SHRtbC5oaWRlRGVsZXRlQnRuID0gZnVuY3Rpb24gKCkge1xuICAgIGJveEh0bWwuZGVsZXRlRWwuY2xhc3NMaXN0LmFkZChib3hIdG1sLmhpZGVDbGFzcyk7XG4gIH07XG59XG4iLCJpbXBvcnQgeyBib3hIdG1sIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9ub3RlLWJveC9tYWluXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBub3RlUHJvZ3Jlc3MoZGF0YSkge1xuICAvLyByZXNldFxuICBib3hIdG1sLmhpZGVNZXNzYWdlKCk7XG4gIGJveEh0bWwuaGlkZUlucHV0KCk7XG4gIGJveEh0bWwuaGlkZUNvbnRlbnQoKTtcbiAgYm94SHRtbC5oaWRlU2F2ZUJ0bigpO1xuICBib3hIdG1sLmhpZGVFZGl0QnRuKCk7XG4gIGJveEh0bWwuaGlkZURlbGV0ZUJ0bigpO1xuICAvLyBzZXQgdGl0bGVcbiAgYm94SHRtbC5zZXRUaXRsZShkYXRhLnNlbGVjdGlvblRleHQpO1xuICAvLyBkZWZpbml0aW9uIG5vdCBmb3VuZCAtPiBjcmVhdGUgYSBuZXcgZGVmaW5pdGlvblxuICBpZiAoIWRhdGEubm90ZSkge1xuICAgIGJveEh0bWwuaW5wdXRFbC52YWx1ZSA9IG51bGw7XG4gICAgYm94SHRtbC5zaG93SW5wdXQoKTtcbiAgICBib3hIdG1sLnNob3dTYXZlQnRuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJveEh0bWwuc2V0Q29udGVudChkYXRhLm5vdGUpO1xuICBib3hIdG1sLnNob3dDb250ZW50KCk7XG4gIGJveEh0bWwuc2hvd0VkaXRCdG4oKTtcbiAgYm94SHRtbC5zaG93RGVsZXRlQnRuKCk7XG59XG4iLCJjb25zdCBoaWdobGlnaHRDbGFzcyA9IFwidmwtbm90ZS1oaWdobGlnaHRcIjtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIG5vdGVIaWdobGlnaHRQcm9ncmVzcygpIHtcbiAgY29uc3Qgbm90ZXMgPSBhd2FpdCBnZXROb3RlU3RvcmFnZSgpO1xuICBjb25zb2xlLmxvZyhub3Rlcyk7XG4gIG5vZGVSZXBsYWNlKGRvY3VtZW50LmJvZHksIG5vdGVzKTtcbn1cblxuZnVuY3Rpb24gZ2V0Tm90ZVN0b3JhZ2UoKSB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgIGNvbnN0IHN0b3JhZ2VLZXkgPSBwcm9jZXNzLmVudi5WVUVfQVBQX1NUT1JBR0U7XG4gICAgY2hyb21lLnN0b3JhZ2UubG9jYWwuZ2V0KFtzdG9yYWdlS2V5XSwgZnVuY3Rpb24gKHJlc3VsdCkge1xuICAgICAgbGV0IG5vdGVEYXRhID0ge307XG4gICAgICBpZiAocmVzdWx0W3N0b3JhZ2VLZXldICYmIHJlc3VsdFtzdG9yYWdlS2V5XVtcIm5vdGVEYXRhXCJdKSB7XG4gICAgICAgIG5vdGVEYXRhID0gcmVzdWx0W3N0b3JhZ2VLZXldW1wibm90ZURhdGFcIl07XG4gICAgICB9XG4gICAgICByZXNvbHZlKG5vdGVEYXRhKTtcbiAgICB9KTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIG5vZGVSZXBsYWNlKGVsZW1lbnQsIG5vdGVzKSB7XG4gIGNvbnN0IG5vdGVLZXkgPSBPYmplY3Qua2V5cyhub3Rlcyk7XG4gIGlmICghbm90ZUtleS5sZW5ndGgpIHtcbiAgICByZXR1cm47XG4gIH1cbiAgLy8gQ2hlY2sgZWxlbWVudCBub2RlIG9yIHRleHQgbm9kZSBoYXMgc2VhcmNoIHN0cmluZywgY2FzZS1pbnNlbnNpdGl2ZSAoaSlcbiAgY29uc3Qgc2VhcmNoUGF0dGVybiA9IG5ldyBSZWdFeHAobm90ZUtleS5qb2luKFwifFwiKSwgXCJtaVwiKTtcbiAgLy8gTWF0Y2ggb25seSB3b3JkIGJvdW5kYXJ5LCBjYXNlLWluc2Vuc2l0aXZlIChpKSAoYm9vaywgYm9va3MsIGVib29rID0+IG1hdGNoIG9ubHkgYm9vaylcbiAgY29uc3QgbWF0Y2hQYXR0ZXJuID0gbmV3IFJlZ0V4cChgXFxcXGIke25vdGVLZXkuam9pbihcIlxcXFxifFxcXFxiXCIpfVxcXFxiYCwgXCJnbWlcIik7XG4gIC8vIElnbm9yZVxuICBjb25zdCBleGNsdWRlID0gW1wiTk9TQ1JJUFRcIiwgXCJTQ1JJUFRcIl07XG4gIGZvciAobGV0IG5vZGUgb2YgZWxlbWVudC5jaGlsZE5vZGVzKSB7XG4gICAgc3dpdGNoIChub2RlLm5vZGVUeXBlKSB7XG4gICAgICBjYXNlIE5vZGUuRUxFTUVOVF9OT0RFOlxuICAgICAgICAvLyBjaGVjayBleGNsdWRlXG4gICAgICAgIGlmIChleGNsdWRlLmluY2x1ZGVzKG5vZGUubm9kZU5hbWUpKSB7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgLy8gQ2hlY2sgaGFzIHNlYXJjaFBhdHRlcm5cbiAgICAgICAgaWYgKCFzZWFyY2hQYXR0ZXJuLnRlc3Qobm9kZS50ZXh0Q29udGVudCkpIHtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBub2RlUmVwbGFjZShub2RlLCBub3Rlcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSBOb2RlLlRFWFRfTk9ERTpcbiAgICAgICAgLy8gQ2hlY2sgaGFzIHNlYXJjaFBhdHRlcm5cbiAgICAgICAgaWYgKCFzZWFyY2hQYXR0ZXJuLnRlc3Qobm9kZS50ZXh0Q29udGVudCkpIHtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICByZXBsYWNlUHJvZ3Jlc3Mobm9kZSwgbWF0Y2hQYXR0ZXJuKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlIE5vZGUuRE9DVU1FTlRfTk9ERTpcbiAgICAgICAgbm9kZVJlcGxhY2Uobm9kZSwgbm90ZXMpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiByZXBsYWNlUHJvZ3Jlc3Mobm9kZSwgbWF0Y2hQYXR0ZXJuKSB7XG4gIGNvbnN0IHBhcmVudCA9IG5vZGUucGFyZW50Tm9kZTtcbiAgLy8gY2hlY2sgcGFyZW50XG4gIGlmIChwYXJlbnQuY2xhc3NMaXN0LmNvbnRhaW5zKGhpZ2hsaWdodENsYXNzKSkge1xuICAgIHJldHVybjtcbiAgfVxuICAvLyBSZXBsYWNlIHRlbXBcbiAgY29uc3Qgc3RyVGVtcCA9IFwie3tURU1QX1wiO1xuICBjb25zdCBzdHJUZW1wRW5kID0gXCJ9fVwiO1xuICAvLyBtYXRjaFxuICBsZXQgbWF0Y2ggPSBub2RlLnRleHRDb250ZW50Lm1hdGNoKG1hdGNoUGF0dGVybik7XG4gIC8vIENoZWNrIGhhcyBtYXRjaFxuICBpZiAoIW1hdGNoKSB7XG4gICAgcmV0dXJuO1xuICB9XG4gIC8vIFVuaXF1ZSBtYXRjaFxuICBtYXRjaCA9IG1hdGNoLmZpbHRlcigodmFsdWUsIGluZGV4LCBzZWxmKSA9PiB7XG4gICAgcmV0dXJuIHNlbGYuaW5kZXhPZih2YWx1ZSkgPT09IGluZGV4O1xuICB9KTtcbiAgLy8gY2hlY2sgbWF0Y2ggbGVuZ3RoXG4gIGlmICghbWF0Y2gubGVuZ3RoKSB7XG4gICAgcmV0dXJuO1xuICB9XG4gIC8vIENvbnRlbnQgb3JpZ2luXG4gIGxldCBjb250ZW50ID0gbm9kZS50ZXh0Q29udGVudDtcbiAgLy8gQ29udGVudCB0ZW1wIChtdWx0aXBsZSB0ZXh0IG1hdGNoZXMgaW4gc3RyaW5nKVxuICBmb3IgKGxldCBpID0gMDsgaSA8IG1hdGNoLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcmVnZXggPSBuZXcgUmVnRXhwKGBcXFxcYiR7bWF0Y2hbaV19XFxcXGJgLCBcImdtXCIpO1xuICAgIGNvbnN0IHJlcGxhY2VUZW1wID0gYCR7c3RyVGVtcH0ke2l9JHtzdHJUZW1wRW5kfWA7XG4gICAgY29udGVudCA9IGNvbnRlbnQucmVwbGFjZShyZWdleCwgcmVwbGFjZVRlbXApO1xuICB9XG4gIC8vIENvbnRlbnQgcmVwbGFjZVxuICBmb3IgKGxldCBpID0gMDsgaSA8IG1hdGNoLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcmVwbGFjZVRlbXAgPSBgJHtzdHJUZW1wfSR7aX0ke3N0clRlbXBFbmR9YDtcbiAgICBjb25zdCByZWdleCA9IG5ldyBSZWdFeHAocmVwbGFjZVRlbXAsIFwiZ21cIik7XG4gICAgY29uc3QgaGlnaGxpZ2h0ID0gYDxzcGFuIGNsYXNzPVwiJHtoaWdobGlnaHRDbGFzc31cIj4ke21hdGNoW2ldfTwvc3Bhbj5gO1xuICAgIC8vIENvbnRlbnQgd2l0aCB0b29sdGlwXG4gICAgY29udGVudCA9IGNvbnRlbnQucmVwbGFjZShyZWdleCwgaGlnaGxpZ2h0KTtcbiAgfVxuICAvLyBSZXBsYWNlXG4gIGNvbnN0IHJlcGxhY2VtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChcInNwYW5cIik7XG4gIHJlcGxhY2VtZW50LmlubmVySFRNTCA9IGNvbnRlbnQ7XG4gIG5vZGUucmVwbGFjZVdpdGgocmVwbGFjZW1lbnQpO1xuICAvLyBhZGQgZXZlbnQgaGFuZGxlcnNcbiAgaGlnaGxpZ2h0RXZlbnQocmVwbGFjZW1lbnQpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVmcmVzaEhpZ2hsaWdodE5vdGVzKCkge1xuICBhd2FpdCBjbGVhbk5vdGVzKCk7XG4gIGF3YWl0IG5vdGVIaWdobGlnaHRQcm9ncmVzcygpO1xufVxuXG5hc3luYyBmdW5jdGlvbiBjbGVhbk5vdGVzKCkge1xuICAvLyBnZXQgbm90ZXNcbiAgbGV0IG5vdGVzO1xuICBub3RlcyA9IGF3YWl0IGdldE5vdGVTdG9yYWdlKCk7XG4gIC8vIG5vdGUga2V5cyAmIHNlYXJjaCBwYXR0ZXJuXG4gIGNvbnN0IG5vdGVLZXlzID0gT2JqZWN0LmtleXMobm90ZXMpO1xuICBsZXQgc2VhcmNoUGF0dGVybiA9IG51bGw7XG4gIGlmIChub3RlS2V5cy5sZW5ndGgpIHtcbiAgICBzZWFyY2hQYXR0ZXJuID0gbmV3IFJlZ0V4cChub3RlS2V5cy5qb2luKFwifFwiKSwgXCJtaVwiKTtcbiAgfVxuICBjb25zdCBoaWdobGlnaHRzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbChgLiR7aGlnaGxpZ2h0Q2xhc3N9YCk7XG4gIGhpZ2hsaWdodHMuZm9yRWFjaCgoaXRlbSkgPT4ge1xuICAgIGlmIChzZWFyY2hQYXR0ZXJuICYmIHNlYXJjaFBhdHRlcm4udGVzdChpdGVtLnRleHRDb250ZW50KSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjaGlsZEVsZW1lbnQgPSBpdGVtLmlubmVySFRNTDtcbiAgICBpdGVtLnJlcGxhY2VXaXRoKGNoaWxkRWxlbWVudCk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBoaWdobGlnaHRFdmVudChyZXBsYWNlbWVudCkge1xuICBjb25zdCBoaWdobGlnaHRzID0gcmVwbGFjZW1lbnQucXVlcnlTZWxlY3RvckFsbChgLiR7aGlnaGxpZ2h0Q2xhc3N9YCk7XG4gIGhpZ2hsaWdodHMuZm9yRWFjaCgoaXRlbSkgPT4ge1xuICAgIGl0ZW0uYWRkRXZlbnRMaXN0ZW5lcihcImNsaWNrXCIsIGZ1bmN0aW9uICgpIHtcbiAgICAgIC8vIGNyZWF0ZSBzZWxlY3Rpb25cbiAgICAgIGNvbnN0IHNlbGVjdGlvbiA9IHdpbmRvdy5nZXRTZWxlY3Rpb24oKTtcbiAgICAgIGNvbnN0IHJhbmdlID0gZG9jdW1lbnQuY3JlYXRlUmFuZ2UoKTtcbiAgICAgIHJhbmdlLnNlbGVjdE5vZGVDb250ZW50cyh0aGlzKTtcbiAgICAgIGlmICghc2VsZWN0aW9uLnRvU3RyaW5nKCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLnJlbW92ZUFsbFJhbmdlcygpO1xuICAgICAgICBzZWxlY3Rpb24uYWRkUmFuZ2UocmFuZ2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZWN0aW9uLnJlbW92ZUFsbFJhbmdlcygpO1xuICAgICAgfVxuICAgICAgLy8gZmluZCBub3RlXG4gICAgICBjaHJvbWUucnVudGltZS5zZW5kTWVzc2FnZShcbiAgICAgICAge1xuICAgICAgICAgIHR5cGU6IFwiZmluZC1ub3RlXCIsXG4gICAgICAgICAgdGV4dDogdGhpcy50ZXh0Q29udGVudC50cmltKCksXG4gICAgICAgIH0sXG4gICAgICAgICgpID0+IHtcbiAgICAgICAgICBpZiAoY2hyb21lLnJ1bnRpbWUubGFzdEVycm9yKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnNvbGUubG9nKGNocm9tZS5ydW50aW1lLmxhc3RFcnJvcik7XG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfSk7XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm90ZUhpZ2hsaWdodE9ic2VydmVyKCkge1xuICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICBzZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgaWYgKCFjaGFuZ2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNoYW5nZWQgPSBmYWxzZTtcbiAgICBub3RlSGlnaGxpZ2h0UHJvZ3Jlc3MoKS50aGVuKCk7XG4gIH0sIDUwMDApO1xuICBjb25zdCBvYnNlcnZlciA9IG5ldyBNdXRhdGlvbk9ic2VydmVyKCgpID0+IHtcbiAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgfSk7XG4gIG9ic2VydmVyLm9ic2VydmUoZG9jdW1lbnQuYm9keSwgeyBjaGlsZExpc3Q6IHRydWUsIHN1YnRyZWU6IHRydWUgfSk7XG59XG4iLCJpbXBvcnQgeyBib3hIdG1sLCBzZXRCb3hIdG1sUG9zaXRpb24gfSBmcm9tIFwiQC9lbnRyeS9jb250ZW50L25vdGUtYm94L21haW5cIjtcbmltcG9ydCB7IG5vdGVQcm9ncmVzcyB9IGZyb20gXCJAL2VudHJ5L2NvbnRlbnQvbm90ZS9ub3RlLWRhdGFcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHNob3dOb3RlKGRhdGEpIHtcbiAgY29uc29sZS5sb2coXCJkYXRhXCIsIGRhdGEpO1xuICAvLyBub3Qgc3VwcG9ydCB3aXRoIHRleHQgbG9uZ1xuICBpZiAoZGF0YS5pc0xvbmdUZXh0KSB7XG4gICAgYm94SHRtbC5oaWRlKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIC8vIHNlbGVjdGlvblxuICBjb25zdCBzZWxlY3Rpb24gPSB3aW5kb3cuZ2V0U2VsZWN0aW9uKCk7XG4gIC8vIGNoZWNrIHNlbGVjdGlvblxuICBpZiAoc2VsZWN0aW9uLnJhbmdlQ291bnQgPD0gMCkge1xuICAgIHJldHVybjtcbiAgfVxuICAvLyByYW5nZSAmIHJlY3RcbiAgY29uc3QgcmFuZ2UgPSBzZWxlY3Rpb24uZ2V0UmFuZ2VBdCgwKTtcbiAgY29uc3QgcmVjdCA9IHJhbmdlLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zb2xlLmxvZyhcInJlYWN0XCIsIHJlY3QpO1xuICAvLyBkZWZpbml0aW9uIGRhdGEgcHJvZ3Jlc3NcbiAgbm90ZVByb2dyZXNzKGRhdGEpO1xuICAvLyBzaG93XG4gIGJveEh0bWwuc2hvdygpO1xuICAvLyBwb3NpdGlvblxuICBjb25zdCBwb3NpdGlvbiA9IGdldEJveEh0bWxQb3NpdGlvbihyZWN0KTtcbiAgY29uc29sZS5sb2coXCJwb3NpdGlvblwiLCBwb3NpdGlvbik7XG4gIC8vIHN0eWxlXG4gIGNvbnN0IHN0eWxlID0gZ2V0Qm94SHRtbFN0eWxlKHBvc2l0aW9uKTtcbiAgLy8gc2V0IHBvc2l0aW9uXG4gIHNldEJveEh0bWxQb3NpdGlvbihzdHlsZSk7XG59XG5cbmZ1bmN0aW9uIGdldEJveEh0bWxQb3NpdGlvbihyZWN0KSB7XG4gIC8vIHdpbmRvdyBoZWlnaHRcbiAgY29uc3Qgd2luZG93SGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAvLyBkb2N1bWVudCB3aWR0aFxuICBjb25zdCBkb2N1bWVudFdpZHRoID0gZG9jdW1lbnQuYm9keS5jbGllbnRXaWR0aDtcbiAgLy8gc2Nyb2xsXG4gIC8vIG5vaW5zcGVjdGlvbiBBbGxcbiAgY29uc3Qgc2Nyb2xsVG9wID0gd2luZG93LnBhZ2VZT2Zmc2V0IHx8IGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5zY3JvbGxUb3A7XG4gIC8vIG5vaW5zcGVjdGlvbiBBbGxcbiAgY29uc3Qgc2Nyb2xsTGVmdCA9IHdpbmRvdy5wYWdlWE9mZnNldCB8fCBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuc2Nyb2xsTGVmdDtcbiAgLy8gY2VudGVyIG9mIHNlbGVjdGlvblxuICBjb25zdCBjZW50ZXIgPSByZWN0LmxlZnQgKyBzY3JvbGxMZWZ0ICsgcmVjdC53aWR0aCAvIDI7XG4gIC8vIHRvcCAmIGJvdHRvbVxuICBjb25zdCBtYXJnaW5Ub3AgPSA1O1xuICBjb25zdCBtYXJnaW5Cb3R0b20gPSA1O1xuICBsZXQgdG9wID0gTWF0aC5yb3VuZChyZWN0LnRvcCArIHNjcm9sbFRvcCArIHJlY3QuaGVpZ2h0ICsgbWFyZ2luVG9wKTtcbiAgaWYgKHJlY3QudG9wID4gd2luZG93SGVpZ2h0IC8gMikge1xuICAgIHRvcCA9IE1hdGgucm91bmQoXG4gICAgICB0b3AgLSBtYXJnaW5Ub3AgLSBib3hIdG1sLmhlaWdodCAtIHJlY3QuaGVpZ2h0IC0gbWFyZ2luQm90dG9tXG4gICAgKTtcbiAgfVxuICAvLyBsZWZ0ICYgcmlnaHRcbiAgbGV0IGxlZnQgPSBNYXRoLnJvdW5kKGNlbnRlciArIHNjcm9sbExlZnQgLSBib3hIdG1sLndpZHRoIC8gMik7XG4gIGxldCByaWdodCA9IG51bGw7XG4gIC8vIGNoZWNrIGxlZnQgcG9zaXRpb25cbiAgaWYgKGxlZnQgPCA1KSB7XG4gICAgbGVmdCA9IDU7XG4gIH1cbiAgaWYgKGxlZnQgPiBkb2N1bWVudFdpZHRoIC8gMikge1xuICAgIHJpZ2h0ID0gTWF0aC5yb3VuZChcbiAgICAgIGRvY3VtZW50V2lkdGggLSAoY2VudGVyICsgc2Nyb2xsTGVmdCkgLSBib3hIdG1sLndpZHRoIC8gMlxuICAgICk7XG4gICAgbGVmdCA9IG51bGw7XG4gIH1cbiAgLy8gY2hlY2sgcmlnaHQgcG9zaXRpb25cbiAgaWYgKHJpZ2h0ICYmIHJpZ2h0IDwgNSkge1xuICAgIHJpZ2h0ID0gNTtcbiAgfVxuICAvLyByZXR1cm5cbiAgcmV0dXJuIHtcbiAgICB0b3AsXG4gICAgbGVmdCxcbiAgICByaWdodCxcbiAgfTtcbn1cblxuZnVuY3Rpb24gZ2V0Qm94SHRtbFN0eWxlKHBvc2l0aW9uKSB7XG4gIGNvbnN0IHN0eWxlQXJyID0gW107XG4gIGZvciAobGV0IGkgaW4gcG9zaXRpb24pIHtcbiAgICBpZiAoIXBvc2l0aW9uW2ldKSB7XG4gICAgICBzdHlsZUFyci5wdXNoKGAke2l9OmF1dG87YCk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgc3R5bGVBcnIucHVzaChgJHtpfToke3Bvc2l0aW9uW2ldfXB4O2ApO1xuICB9XG4gIGNvbnNvbGUubG9nKFwic3R5bGVBcnJcIiwgc3R5bGVBcnIpO1xuICByZXR1cm4gc3R5bGVBcnIuam9pbihcIlwiKTtcbn1cbiIsIid1c2Ugc3RyaWN0JztcbnZhciBpc0NhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLWNhbGxhYmxlJyk7XG52YXIgdHJ5VG9TdHJpbmcgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdHJ5LXRvLXN0cmluZycpO1xuXG52YXIgJFR5cGVFcnJvciA9IFR5cGVFcnJvcjtcblxuLy8gYEFzc2VydDogSXNDYWxsYWJsZShhcmd1bWVudCkgaXMgdHJ1ZWBcbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGFyZ3VtZW50KSB7XG4gIGlmIChpc0NhbGxhYmxlKGFyZ3VtZW50KSkgcmV0dXJuIGFyZ3VtZW50O1xuICB0aHJvdyAkVHlwZUVycm9yKHRyeVRvU3RyaW5nKGFyZ3VtZW50KSArICcgaXMgbm90IGEgZnVuY3Rpb24nKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgaXNPYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtb2JqZWN0Jyk7XG5cbnZhciAkU3RyaW5nID0gU3RyaW5nO1xudmFyICRUeXBlRXJyb3IgPSBUeXBlRXJyb3I7XG5cbi8vIGBBc3NlcnQ6IFR5cGUoYXJndW1lbnQpIGlzIE9iamVjdGBcbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGFyZ3VtZW50KSB7XG4gIGlmIChpc09iamVjdChhcmd1bWVudCkpIHJldHVybiBhcmd1bWVudDtcbiAgdGhyb3cgJFR5cGVFcnJvcigkU3RyaW5nKGFyZ3VtZW50KSArICcgaXMgbm90IGFuIG9iamVjdCcpO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciB0b0luZGV4ZWRPYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8taW5kZXhlZC1vYmplY3QnKTtcbnZhciB0b0Fic29sdXRlSW5kZXggPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8tYWJzb2x1dGUtaW5kZXgnKTtcbnZhciBsZW5ndGhPZkFycmF5TGlrZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9sZW5ndGgtb2YtYXJyYXktbGlrZScpO1xuXG4vLyBgQXJyYXkucHJvdG90eXBlLnsgaW5kZXhPZiwgaW5jbHVkZXMgfWAgbWV0aG9kcyBpbXBsZW1lbnRhdGlvblxudmFyIGNyZWF0ZU1ldGhvZCA9IGZ1bmN0aW9uIChJU19JTkNMVURFUykge1xuICByZXR1cm4gZnVuY3Rpb24gKCR0aGlzLCBlbCwgZnJvbUluZGV4KSB7XG4gICAgdmFyIE8gPSB0b0luZGV4ZWRPYmplY3QoJHRoaXMpO1xuICAgIHZhciBsZW5ndGggPSBsZW5ndGhPZkFycmF5TGlrZShPKTtcbiAgICB2YXIgaW5kZXggPSB0b0Fic29sdXRlSW5kZXgoZnJvbUluZGV4LCBsZW5ndGgpO1xuICAgIHZhciB2YWx1ZTtcbiAgICAvLyBBcnJheSNpbmNsdWRlcyB1c2VzIFNhbWVWYWx1ZVplcm8gZXF1YWxpdHkgYWxnb3JpdGhtXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXNlbGYtY29tcGFyZSAtLSBOYU4gY2hlY2tcbiAgICBpZiAoSVNfSU5DTFVERVMgJiYgZWwgIT0gZWwpIHdoaWxlIChsZW5ndGggPiBpbmRleCkge1xuICAgICAgdmFsdWUgPSBPW2luZGV4KytdO1xuICAgICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXNlbGYtY29tcGFyZSAtLSBOYU4gY2hlY2tcbiAgICAgIGlmICh2YWx1ZSAhPSB2YWx1ZSkgcmV0dXJuIHRydWU7XG4gICAgLy8gQXJyYXkjaW5kZXhPZiBpZ25vcmVzIGhvbGVzLCBBcnJheSNpbmNsdWRlcyAtIG5vdFxuICAgIH0gZWxzZSBmb3IgKDtsZW5ndGggPiBpbmRleDsgaW5kZXgrKykge1xuICAgICAgaWYgKChJU19JTkNMVURFUyB8fCBpbmRleCBpbiBPKSAmJiBPW2luZGV4XSA9PT0gZWwpIHJldHVybiBJU19JTkNMVURFUyB8fCBpbmRleCB8fCAwO1xuICAgIH0gcmV0dXJuICFJU19JTkNMVURFUyAmJiAtMTtcbiAgfTtcbn07XG5cbm1vZHVsZS5leHBvcnRzID0ge1xuICAvLyBgQXJyYXkucHJvdG90eXBlLmluY2x1ZGVzYCBtZXRob2RcbiAgLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1hcnJheS5wcm90b3R5cGUuaW5jbHVkZXNcbiAgaW5jbHVkZXM6IGNyZWF0ZU1ldGhvZCh0cnVlKSxcbiAgLy8gYEFycmF5LnByb3RvdHlwZS5pbmRleE9mYCBtZXRob2RcbiAgLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1hcnJheS5wcm90b3R5cGUuaW5kZXhvZlxuICBpbmRleE9mOiBjcmVhdGVNZXRob2QoZmFsc2UpXG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIERFU0NSSVBUT1JTID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Rlc2NyaXB0b3JzJyk7XG52YXIgaXNBcnJheSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1hcnJheScpO1xuXG52YXIgJFR5cGVFcnJvciA9IFR5cGVFcnJvcjtcbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZ2V0b3ducHJvcGVydHlkZXNjcmlwdG9yIC0tIHNhZmVcbnZhciBnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO1xuXG4vLyBTYWZhcmkgPCAxMyBkb2VzIG5vdCB0aHJvdyBhbiBlcnJvciBpbiB0aGlzIGNhc2VcbnZhciBTSUxFTlRfT05fTk9OX1dSSVRBQkxFX0xFTkdUSF9TRVQgPSBERVNDUklQVE9SUyAmJiAhZnVuY3Rpb24gKCkge1xuICAvLyBtYWtlcyBubyBzZW5zZSB3aXRob3V0IHByb3BlciBzdHJpY3QgbW9kZSBzdXBwb3J0XG4gIGlmICh0aGlzICE9PSB1bmRlZmluZWQpIHJldHVybiB0cnVlO1xuICB0cnkge1xuICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZGVmaW5lcHJvcGVydHkgLS0gc2FmZVxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShbXSwgJ2xlbmd0aCcsIHsgd3JpdGFibGU6IGZhbHNlIH0pLmxlbmd0aCA9IDE7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgcmV0dXJuIGVycm9yIGluc3RhbmNlb2YgVHlwZUVycm9yO1xuICB9XG59KCk7XG5cbm1vZHVsZS5leHBvcnRzID0gU0lMRU5UX09OX05PTl9XUklUQUJMRV9MRU5HVEhfU0VUID8gZnVuY3Rpb24gKE8sIGxlbmd0aCkge1xuICBpZiAoaXNBcnJheShPKSAmJiAhZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKE8sICdsZW5ndGgnKS53cml0YWJsZSkge1xuICAgIHRocm93ICRUeXBlRXJyb3IoJ0Nhbm5vdCBzZXQgcmVhZCBvbmx5IC5sZW5ndGgnKTtcbiAgfSByZXR1cm4gTy5sZW5ndGggPSBsZW5ndGg7XG59IDogZnVuY3Rpb24gKE8sIGxlbmd0aCkge1xuICByZXR1cm4gTy5sZW5ndGggPSBsZW5ndGg7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHVuY3VycnlUaGlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLXVuY3VycnktdGhpcycpO1xuXG52YXIgdG9TdHJpbmcgPSB1bmN1cnJ5VGhpcyh7fS50b1N0cmluZyk7XG52YXIgc3RyaW5nU2xpY2UgPSB1bmN1cnJ5VGhpcygnJy5zbGljZSk7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGl0KSB7XG4gIHJldHVybiBzdHJpbmdTbGljZSh0b1N0cmluZyhpdCksIDgsIC0xKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgaGFzT3duID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2hhcy1vd24tcHJvcGVydHknKTtcbnZhciBvd25LZXlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL293bi1rZXlzJyk7XG52YXIgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yTW9kdWxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL29iamVjdC1nZXQtb3duLXByb3BlcnR5LWRlc2NyaXB0b3InKTtcbnZhciBkZWZpbmVQcm9wZXJ0eU1vZHVsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9vYmplY3QtZGVmaW5lLXByb3BlcnR5Jyk7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKHRhcmdldCwgc291cmNlLCBleGNlcHRpb25zKSB7XG4gIHZhciBrZXlzID0gb3duS2V5cyhzb3VyY2UpO1xuICB2YXIgZGVmaW5lUHJvcGVydHkgPSBkZWZpbmVQcm9wZXJ0eU1vZHVsZS5mO1xuICB2YXIgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yID0gZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yTW9kdWxlLmY7XG4gIGZvciAodmFyIGkgPSAwOyBpIDwga2V5cy5sZW5ndGg7IGkrKykge1xuICAgIHZhciBrZXkgPSBrZXlzW2ldO1xuICAgIGlmICghaGFzT3duKHRhcmdldCwga2V5KSAmJiAhKGV4Y2VwdGlvbnMgJiYgaGFzT3duKGV4Y2VwdGlvbnMsIGtleSkpKSB7XG4gICAgICBkZWZpbmVQcm9wZXJ0eSh0YXJnZXQsIGtleSwgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHNvdXJjZSwga2V5KSk7XG4gICAgfVxuICB9XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIERFU0NSSVBUT1JTID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Rlc2NyaXB0b3JzJyk7XG52YXIgZGVmaW5lUHJvcGVydHlNb2R1bGUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvb2JqZWN0LWRlZmluZS1wcm9wZXJ0eScpO1xudmFyIGNyZWF0ZVByb3BlcnR5RGVzY3JpcHRvciA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9jcmVhdGUtcHJvcGVydHktZGVzY3JpcHRvcicpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IERFU0NSSVBUT1JTID8gZnVuY3Rpb24gKG9iamVjdCwga2V5LCB2YWx1ZSkge1xuICByZXR1cm4gZGVmaW5lUHJvcGVydHlNb2R1bGUuZihvYmplY3QsIGtleSwgY3JlYXRlUHJvcGVydHlEZXNjcmlwdG9yKDEsIHZhbHVlKSk7XG59IDogZnVuY3Rpb24gKG9iamVjdCwga2V5LCB2YWx1ZSkge1xuICBvYmplY3Rba2V5XSA9IHZhbHVlO1xuICByZXR1cm4gb2JqZWN0O1xufTtcbiIsIid1c2Ugc3RyaWN0Jztcbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGJpdG1hcCwgdmFsdWUpIHtcbiAgcmV0dXJuIHtcbiAgICBlbnVtZXJhYmxlOiAhKGJpdG1hcCAmIDEpLFxuICAgIGNvbmZpZ3VyYWJsZTogIShiaXRtYXAgJiAyKSxcbiAgICB3cml0YWJsZTogIShiaXRtYXAgJiA0KSxcbiAgICB2YWx1ZTogdmFsdWVcbiAgfTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgaXNDYWxsYWJsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1jYWxsYWJsZScpO1xudmFyIGRlZmluZVByb3BlcnR5TW9kdWxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL29iamVjdC1kZWZpbmUtcHJvcGVydHknKTtcbnZhciBtYWtlQnVpbHRJbiA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9tYWtlLWJ1aWx0LWluJyk7XG52YXIgZGVmaW5lR2xvYmFsUHJvcGVydHkgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZGVmaW5lLWdsb2JhbC1wcm9wZXJ0eScpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChPLCBrZXksIHZhbHVlLCBvcHRpb25zKSB7XG4gIGlmICghb3B0aW9ucykgb3B0aW9ucyA9IHt9O1xuICB2YXIgc2ltcGxlID0gb3B0aW9ucy5lbnVtZXJhYmxlO1xuICB2YXIgbmFtZSA9IG9wdGlvbnMubmFtZSAhPT0gdW5kZWZpbmVkID8gb3B0aW9ucy5uYW1lIDoga2V5O1xuICBpZiAoaXNDYWxsYWJsZSh2YWx1ZSkpIG1ha2VCdWlsdEluKHZhbHVlLCBuYW1lLCBvcHRpb25zKTtcbiAgaWYgKG9wdGlvbnMuZ2xvYmFsKSB7XG4gICAgaWYgKHNpbXBsZSkgT1trZXldID0gdmFsdWU7XG4gICAgZWxzZSBkZWZpbmVHbG9iYWxQcm9wZXJ0eShrZXksIHZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICB0cnkge1xuICAgICAgaWYgKCFvcHRpb25zLnVuc2FmZSkgZGVsZXRlIE9ba2V5XTtcbiAgICAgIGVsc2UgaWYgKE9ba2V5XSkgc2ltcGxlID0gdHJ1ZTtcbiAgICB9IGNhdGNoIChlcnJvcikgeyAvKiBlbXB0eSAqLyB9XG4gICAgaWYgKHNpbXBsZSkgT1trZXldID0gdmFsdWU7XG4gICAgZWxzZSBkZWZpbmVQcm9wZXJ0eU1vZHVsZS5mKE8sIGtleSwge1xuICAgICAgdmFsdWU6IHZhbHVlLFxuICAgICAgZW51bWVyYWJsZTogZmFsc2UsXG4gICAgICBjb25maWd1cmFibGU6ICFvcHRpb25zLm5vbkNvbmZpZ3VyYWJsZSxcbiAgICAgIHdyaXRhYmxlOiAhb3B0aW9ucy5ub25Xcml0YWJsZVxuICAgIH0pO1xuICB9IHJldHVybiBPO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBnbG9iYWwgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZ2xvYmFsJyk7XG5cbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZGVmaW5lcHJvcGVydHkgLS0gc2FmZVxudmFyIGRlZmluZVByb3BlcnR5ID0gT2JqZWN0LmRlZmluZVByb3BlcnR5O1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChrZXksIHZhbHVlKSB7XG4gIHRyeSB7XG4gICAgZGVmaW5lUHJvcGVydHkoZ2xvYmFsLCBrZXksIHsgdmFsdWU6IHZhbHVlLCBjb25maWd1cmFibGU6IHRydWUsIHdyaXRhYmxlOiB0cnVlIH0pO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGdsb2JhbFtrZXldID0gdmFsdWU7XG4gIH0gcmV0dXJuIHZhbHVlO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBmYWlscyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9mYWlscycpO1xuXG4vLyBEZXRlY3QgSUU4J3MgaW5jb21wbGV0ZSBkZWZpbmVQcm9wZXJ0eSBpbXBsZW1lbnRhdGlvblxubW9kdWxlLmV4cG9ydHMgPSAhZmFpbHMoZnVuY3Rpb24gKCkge1xuICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgZXMvbm8tb2JqZWN0LWRlZmluZXByb3BlcnR5IC0tIHJlcXVpcmVkIGZvciB0ZXN0aW5nXG4gIHJldHVybiBPYmplY3QuZGVmaW5lUHJvcGVydHkoe30sIDEsIHsgZ2V0OiBmdW5jdGlvbiAoKSB7IHJldHVybiA3OyB9IH0pWzFdICE9IDc7XG59KTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBkb2N1bWVudEFsbCA9IHR5cGVvZiBkb2N1bWVudCA9PSAnb2JqZWN0JyAmJiBkb2N1bWVudC5hbGw7XG5cbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtSXNIVE1MRERBLWludGVybmFsLXNsb3Rcbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSB1bmljb3JuL25vLXR5cGVvZi11bmRlZmluZWQgLS0gcmVxdWlyZWQgZm9yIHRlc3RpbmdcbnZhciBJU19IVE1MRERBID0gdHlwZW9mIGRvY3VtZW50QWxsID09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50QWxsICE9PSB1bmRlZmluZWQ7XG5cbm1vZHVsZS5leHBvcnRzID0ge1xuICBhbGw6IGRvY3VtZW50QWxsLFxuICBJU19IVE1MRERBOiBJU19IVE1MRERBXG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcbnZhciBpc09iamVjdCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1vYmplY3QnKTtcblxudmFyIGRvY3VtZW50ID0gZ2xvYmFsLmRvY3VtZW50O1xuLy8gdHlwZW9mIGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQgaXMgJ29iamVjdCcgaW4gb2xkIElFXG52YXIgRVhJU1RTID0gaXNPYmplY3QoZG9jdW1lbnQpICYmIGlzT2JqZWN0KGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChpdCkge1xuICByZXR1cm4gRVhJU1RTID8gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChpdCkgOiB7fTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgJFR5cGVFcnJvciA9IFR5cGVFcnJvcjtcbnZhciBNQVhfU0FGRV9JTlRFR0VSID0gMHgxRkZGRkZGRkZGRkZGRjsgLy8gMiAqKiA1MyAtIDEgPT0gOTAwNzE5OTI1NDc0MDk5MVxuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChpdCkge1xuICBpZiAoaXQgPiBNQVhfU0FGRV9JTlRFR0VSKSB0aHJvdyAkVHlwZUVycm9yKCdNYXhpbXVtIGFsbG93ZWQgaW5kZXggZXhjZWVkZWQnKTtcbiAgcmV0dXJuIGl0O1xufTtcbiIsIid1c2Ugc3RyaWN0Jztcbm1vZHVsZS5leHBvcnRzID0gdHlwZW9mIG5hdmlnYXRvciAhPSAndW5kZWZpbmVkJyAmJiBTdHJpbmcobmF2aWdhdG9yLnVzZXJBZ2VudCkgfHwgJyc7XG4iLCIndXNlIHN0cmljdCc7XG52YXIgZ2xvYmFsID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2dsb2JhbCcpO1xudmFyIHVzZXJBZ2VudCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9lbmdpbmUtdXNlci1hZ2VudCcpO1xuXG52YXIgcHJvY2VzcyA9IGdsb2JhbC5wcm9jZXNzO1xudmFyIERlbm8gPSBnbG9iYWwuRGVubztcbnZhciB2ZXJzaW9ucyA9IHByb2Nlc3MgJiYgcHJvY2Vzcy52ZXJzaW9ucyB8fCBEZW5vICYmIERlbm8udmVyc2lvbjtcbnZhciB2OCA9IHZlcnNpb25zICYmIHZlcnNpb25zLnY4O1xudmFyIG1hdGNoLCB2ZXJzaW9uO1xuXG5pZiAodjgpIHtcbiAgbWF0Y2ggPSB2OC5zcGxpdCgnLicpO1xuICAvLyBpbiBvbGQgQ2hyb21lLCB2ZXJzaW9ucyBvZiBWOCBpc24ndCBWOCA9IENocm9tZSAvIDEwXG4gIC8vIGJ1dCB0aGVpciBjb3JyZWN0IHZlcnNpb25zIGFyZSBub3QgaW50ZXJlc3RpbmcgZm9yIHVzXG4gIHZlcnNpb24gPSBtYXRjaFswXSA+IDAgJiYgbWF0Y2hbMF0gPCA0ID8gMSA6ICsobWF0Y2hbMF0gKyBtYXRjaFsxXSk7XG59XG5cbi8vIEJyb3dzZXJGUyBOb2RlSlMgYHByb2Nlc3NgIHBvbHlmaWxsIGluY29ycmVjdGx5IHNldCBgLnY4YCB0byBgMC4wYFxuLy8gc28gY2hlY2sgYHVzZXJBZ2VudGAgZXZlbiBpZiBgLnY4YCBleGlzdHMsIGJ1dCAwXG5pZiAoIXZlcnNpb24gJiYgdXNlckFnZW50KSB7XG4gIG1hdGNoID0gdXNlckFnZW50Lm1hdGNoKC9FZGdlXFwvKFxcZCspLyk7XG4gIGlmICghbWF0Y2ggfHwgbWF0Y2hbMV0gPj0gNzQpIHtcbiAgICBtYXRjaCA9IHVzZXJBZ2VudC5tYXRjaCgvQ2hyb21lXFwvKFxcZCspLyk7XG4gICAgaWYgKG1hdGNoKSB2ZXJzaW9uID0gK21hdGNoWzFdO1xuICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gdmVyc2lvbjtcbiIsIid1c2Ugc3RyaWN0Jztcbi8vIElFOC0gZG9uJ3QgZW51bSBidWcga2V5c1xubW9kdWxlLmV4cG9ydHMgPSBbXG4gICdjb25zdHJ1Y3RvcicsXG4gICdoYXNPd25Qcm9wZXJ0eScsXG4gICdpc1Byb3RvdHlwZU9mJyxcbiAgJ3Byb3BlcnR5SXNFbnVtZXJhYmxlJyxcbiAgJ3RvTG9jYWxlU3RyaW5nJyxcbiAgJ3RvU3RyaW5nJyxcbiAgJ3ZhbHVlT2YnXG5dO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcbnZhciBnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvb2JqZWN0LWdldC1vd24tcHJvcGVydHktZGVzY3JpcHRvcicpLmY7XG52YXIgY3JlYXRlTm9uRW51bWVyYWJsZVByb3BlcnR5ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2NyZWF0ZS1ub24tZW51bWVyYWJsZS1wcm9wZXJ0eScpO1xudmFyIGRlZmluZUJ1aWx0SW4gPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZGVmaW5lLWJ1aWx0LWluJyk7XG52YXIgZGVmaW5lR2xvYmFsUHJvcGVydHkgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZGVmaW5lLWdsb2JhbC1wcm9wZXJ0eScpO1xudmFyIGNvcHlDb25zdHJ1Y3RvclByb3BlcnRpZXMgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvY29weS1jb25zdHJ1Y3Rvci1wcm9wZXJ0aWVzJyk7XG52YXIgaXNGb3JjZWQgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtZm9yY2VkJyk7XG5cbi8qXG4gIG9wdGlvbnMudGFyZ2V0ICAgICAgICAgLSBuYW1lIG9mIHRoZSB0YXJnZXQgb2JqZWN0XG4gIG9wdGlvbnMuZ2xvYmFsICAgICAgICAgLSB0YXJnZXQgaXMgdGhlIGdsb2JhbCBvYmplY3RcbiAgb3B0aW9ucy5zdGF0ICAgICAgICAgICAtIGV4cG9ydCBhcyBzdGF0aWMgbWV0aG9kcyBvZiB0YXJnZXRcbiAgb3B0aW9ucy5wcm90byAgICAgICAgICAtIGV4cG9ydCBhcyBwcm90b3R5cGUgbWV0aG9kcyBvZiB0YXJnZXRcbiAgb3B0aW9ucy5yZWFsICAgICAgICAgICAtIHJlYWwgcHJvdG90eXBlIG1ldGhvZCBmb3IgdGhlIGBwdXJlYCB2ZXJzaW9uXG4gIG9wdGlvbnMuZm9yY2VkICAgICAgICAgLSBleHBvcnQgZXZlbiBpZiB0aGUgbmF0aXZlIGZlYXR1cmUgaXMgYXZhaWxhYmxlXG4gIG9wdGlvbnMuYmluZCAgICAgICAgICAgLSBiaW5kIG1ldGhvZHMgdG8gdGhlIHRhcmdldCwgcmVxdWlyZWQgZm9yIHRoZSBgcHVyZWAgdmVyc2lvblxuICBvcHRpb25zLndyYXAgICAgICAgICAgIC0gd3JhcCBjb25zdHJ1Y3RvcnMgdG8gcHJldmVudGluZyBnbG9iYWwgcG9sbHV0aW9uLCByZXF1aXJlZCBmb3IgdGhlIGBwdXJlYCB2ZXJzaW9uXG4gIG9wdGlvbnMudW5zYWZlICAgICAgICAgLSB1c2UgdGhlIHNpbXBsZSBhc3NpZ25tZW50IG9mIHByb3BlcnR5IGluc3RlYWQgb2YgZGVsZXRlICsgZGVmaW5lUHJvcGVydHlcbiAgb3B0aW9ucy5zaGFtICAgICAgICAgICAtIGFkZCBhIGZsYWcgdG8gbm90IGNvbXBsZXRlbHkgZnVsbCBwb2x5ZmlsbHNcbiAgb3B0aW9ucy5lbnVtZXJhYmxlICAgICAtIGV4cG9ydCBhcyBlbnVtZXJhYmxlIHByb3BlcnR5XG4gIG9wdGlvbnMuZG9udENhbGxHZXRTZXQgLSBwcmV2ZW50IGNhbGxpbmcgYSBnZXR0ZXIgb24gdGFyZ2V0XG4gIG9wdGlvbnMubmFtZSAgICAgICAgICAgLSB0aGUgLm5hbWUgb2YgdGhlIGZ1bmN0aW9uIGlmIGl0IGRvZXMgbm90IG1hdGNoIHRoZSBrZXlcbiovXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChvcHRpb25zLCBzb3VyY2UpIHtcbiAgdmFyIFRBUkdFVCA9IG9wdGlvbnMudGFyZ2V0O1xuICB2YXIgR0xPQkFMID0gb3B0aW9ucy5nbG9iYWw7XG4gIHZhciBTVEFUSUMgPSBvcHRpb25zLnN0YXQ7XG4gIHZhciBGT1JDRUQsIHRhcmdldCwga2V5LCB0YXJnZXRQcm9wZXJ0eSwgc291cmNlUHJvcGVydHksIGRlc2NyaXB0b3I7XG4gIGlmIChHTE9CQUwpIHtcbiAgICB0YXJnZXQgPSBnbG9iYWw7XG4gIH0gZWxzZSBpZiAoU1RBVElDKSB7XG4gICAgdGFyZ2V0ID0gZ2xvYmFsW1RBUkdFVF0gfHwgZGVmaW5lR2xvYmFsUHJvcGVydHkoVEFSR0VULCB7fSk7XG4gIH0gZWxzZSB7XG4gICAgdGFyZ2V0ID0gKGdsb2JhbFtUQVJHRVRdIHx8IHt9KS5wcm90b3R5cGU7XG4gIH1cbiAgaWYgKHRhcmdldCkgZm9yIChrZXkgaW4gc291cmNlKSB7XG4gICAgc291cmNlUHJvcGVydHkgPSBzb3VyY2Vba2V5XTtcbiAgICBpZiAob3B0aW9ucy5kb250Q2FsbEdldFNldCkge1xuICAgICAgZGVzY3JpcHRvciA9IGdldE93blByb3BlcnR5RGVzY3JpcHRvcih0YXJnZXQsIGtleSk7XG4gICAgICB0YXJnZXRQcm9wZXJ0eSA9IGRlc2NyaXB0b3IgJiYgZGVzY3JpcHRvci52YWx1ZTtcbiAgICB9IGVsc2UgdGFyZ2V0UHJvcGVydHkgPSB0YXJnZXRba2V5XTtcbiAgICBGT1JDRUQgPSBpc0ZvcmNlZChHTE9CQUwgPyBrZXkgOiBUQVJHRVQgKyAoU1RBVElDID8gJy4nIDogJyMnKSArIGtleSwgb3B0aW9ucy5mb3JjZWQpO1xuICAgIC8vIGNvbnRhaW5lZCBpbiB0YXJnZXRcbiAgICBpZiAoIUZPUkNFRCAmJiB0YXJnZXRQcm9wZXJ0eSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBpZiAodHlwZW9mIHNvdXJjZVByb3BlcnR5ID09IHR5cGVvZiB0YXJnZXRQcm9wZXJ0eSkgY29udGludWU7XG4gICAgICBjb3B5Q29uc3RydWN0b3JQcm9wZXJ0aWVzKHNvdXJjZVByb3BlcnR5LCB0YXJnZXRQcm9wZXJ0eSk7XG4gICAgfVxuICAgIC8vIGFkZCBhIGZsYWcgdG8gbm90IGNvbXBsZXRlbHkgZnVsbCBwb2x5ZmlsbHNcbiAgICBpZiAob3B0aW9ucy5zaGFtIHx8ICh0YXJnZXRQcm9wZXJ0eSAmJiB0YXJnZXRQcm9wZXJ0eS5zaGFtKSkge1xuICAgICAgY3JlYXRlTm9uRW51bWVyYWJsZVByb3BlcnR5KHNvdXJjZVByb3BlcnR5LCAnc2hhbScsIHRydWUpO1xuICAgIH1cbiAgICBkZWZpbmVCdWlsdEluKHRhcmdldCwga2V5LCBzb3VyY2VQcm9wZXJ0eSwgb3B0aW9ucyk7XG4gIH1cbn07XG4iLCIndXNlIHN0cmljdCc7XG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChleGVjKSB7XG4gIHRyeSB7XG4gICAgcmV0dXJuICEhZXhlYygpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJldHVybiB0cnVlO1xuICB9XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG5cbm1vZHVsZS5leHBvcnRzID0gIWZhaWxzKGZ1bmN0aW9uICgpIHtcbiAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLWZ1bmN0aW9uLXByb3RvdHlwZS1iaW5kIC0tIHNhZmVcbiAgdmFyIHRlc3QgPSAoZnVuY3Rpb24gKCkgeyAvKiBlbXB0eSAqLyB9KS5iaW5kKCk7XG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wcm90b3R5cGUtYnVpbHRpbnMgLS0gc2FmZVxuICByZXR1cm4gdHlwZW9mIHRlc3QgIT0gJ2Z1bmN0aW9uJyB8fCB0ZXN0Lmhhc093blByb3BlcnR5KCdwcm90b3R5cGUnKTtcbn0pO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIE5BVElWRV9CSU5EID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLWJpbmQtbmF0aXZlJyk7XG5cbnZhciBjYWxsID0gRnVuY3Rpb24ucHJvdG90eXBlLmNhbGw7XG5cbm1vZHVsZS5leHBvcnRzID0gTkFUSVZFX0JJTkQgPyBjYWxsLmJpbmQoY2FsbCkgOiBmdW5jdGlvbiAoKSB7XG4gIHJldHVybiBjYWxsLmFwcGx5KGNhbGwsIGFyZ3VtZW50cyk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIERFU0NSSVBUT1JTID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Rlc2NyaXB0b3JzJyk7XG52YXIgaGFzT3duID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2hhcy1vd24tcHJvcGVydHknKTtcblxudmFyIEZ1bmN0aW9uUHJvdG90eXBlID0gRnVuY3Rpb24ucHJvdG90eXBlO1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1nZXRvd25wcm9wZXJ0eWRlc2NyaXB0b3IgLS0gc2FmZVxudmFyIGdldERlc2NyaXB0b3IgPSBERVNDUklQVE9SUyAmJiBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO1xuXG52YXIgRVhJU1RTID0gaGFzT3duKEZ1bmN0aW9uUHJvdG90eXBlLCAnbmFtZScpO1xuLy8gYWRkaXRpb25hbCBwcm90ZWN0aW9uIGZyb20gbWluaWZpZWQgLyBtYW5nbGVkIC8gZHJvcHBlZCBmdW5jdGlvbiBuYW1lc1xudmFyIFBST1BFUiA9IEVYSVNUUyAmJiAoZnVuY3Rpb24gc29tZXRoaW5nKCkgeyAvKiBlbXB0eSAqLyB9KS5uYW1lID09PSAnc29tZXRoaW5nJztcbnZhciBDT05GSUdVUkFCTEUgPSBFWElTVFMgJiYgKCFERVNDUklQVE9SUyB8fCAoREVTQ1JJUFRPUlMgJiYgZ2V0RGVzY3JpcHRvcihGdW5jdGlvblByb3RvdHlwZSwgJ25hbWUnKS5jb25maWd1cmFibGUpKTtcblxubW9kdWxlLmV4cG9ydHMgPSB7XG4gIEVYSVNUUzogRVhJU1RTLFxuICBQUk9QRVI6IFBST1BFUixcbiAgQ09ORklHVVJBQkxFOiBDT05GSUdVUkFCTEVcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgTkFUSVZFX0JJTkQgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZnVuY3Rpb24tYmluZC1uYXRpdmUnKTtcblxudmFyIEZ1bmN0aW9uUHJvdG90eXBlID0gRnVuY3Rpb24ucHJvdG90eXBlO1xudmFyIGNhbGwgPSBGdW5jdGlvblByb3RvdHlwZS5jYWxsO1xudmFyIHVuY3VycnlUaGlzV2l0aEJpbmQgPSBOQVRJVkVfQklORCAmJiBGdW5jdGlvblByb3RvdHlwZS5iaW5kLmJpbmQoY2FsbCwgY2FsbCk7XG5cbm1vZHVsZS5leHBvcnRzID0gTkFUSVZFX0JJTkQgPyB1bmN1cnJ5VGhpc1dpdGhCaW5kIDogZnVuY3Rpb24gKGZuKSB7XG4gIHJldHVybiBmdW5jdGlvbiAoKSB7XG4gICAgcmV0dXJuIGNhbGwuYXBwbHkoZm4sIGFyZ3VtZW50cyk7XG4gIH07XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcbnZhciBpc0NhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLWNhbGxhYmxlJyk7XG5cbnZhciBhRnVuY3Rpb24gPSBmdW5jdGlvbiAoYXJndW1lbnQpIHtcbiAgcmV0dXJuIGlzQ2FsbGFibGUoYXJndW1lbnQpID8gYXJndW1lbnQgOiB1bmRlZmluZWQ7XG59O1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChuYW1lc3BhY2UsIG1ldGhvZCkge1xuICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA8IDIgPyBhRnVuY3Rpb24oZ2xvYmFsW25hbWVzcGFjZV0pIDogZ2xvYmFsW25hbWVzcGFjZV0gJiYgZ2xvYmFsW25hbWVzcGFjZV1bbWV0aG9kXTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgYUNhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2EtY2FsbGFibGUnKTtcbnZhciBpc051bGxPclVuZGVmaW5lZCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1udWxsLW9yLXVuZGVmaW5lZCcpO1xuXG4vLyBgR2V0TWV0aG9kYCBhYnN0cmFjdCBvcGVyYXRpb25cbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtZ2V0bWV0aG9kXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChWLCBQKSB7XG4gIHZhciBmdW5jID0gVltQXTtcbiAgcmV0dXJuIGlzTnVsbE9yVW5kZWZpbmVkKGZ1bmMpID8gdW5kZWZpbmVkIDogYUNhbGxhYmxlKGZ1bmMpO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBjaGVjayA9IGZ1bmN0aW9uIChpdCkge1xuICByZXR1cm4gaXQgJiYgaXQuTWF0aCA9PSBNYXRoICYmIGl0O1xufTtcblxuLy8gaHR0cHM6Ly9naXRodWIuY29tL3psb2lyb2NrL2NvcmUtanMvaXNzdWVzLzg2I2lzc3VlY29tbWVudC0xMTU3NTkwMjhcbm1vZHVsZS5leHBvcnRzID1cbiAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLWdsb2JhbC10aGlzIC0tIHNhZmVcbiAgY2hlY2sodHlwZW9mIGdsb2JhbFRoaXMgPT0gJ29iamVjdCcgJiYgZ2xvYmFsVGhpcykgfHxcbiAgY2hlY2sodHlwZW9mIHdpbmRvdyA9PSAnb2JqZWN0JyAmJiB3aW5kb3cpIHx8XG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1yZXN0cmljdGVkLWdsb2JhbHMgLS0gc2FmZVxuICBjaGVjayh0eXBlb2Ygc2VsZiA9PSAnb2JqZWN0JyAmJiBzZWxmKSB8fFxuICBjaGVjayh0eXBlb2YgZ2xvYmFsID09ICdvYmplY3QnICYmIGdsb2JhbCkgfHxcbiAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLW5ldy1mdW5jIC0tIGZhbGxiYWNrXG4gIChmdW5jdGlvbiAoKSB7IHJldHVybiB0aGlzOyB9KSgpIHx8IHRoaXMgfHwgRnVuY3Rpb24oJ3JldHVybiB0aGlzJykoKTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciB1bmN1cnJ5VGhpcyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9mdW5jdGlvbi11bmN1cnJ5LXRoaXMnKTtcbnZhciB0b09iamVjdCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy90by1vYmplY3QnKTtcblxudmFyIGhhc093blByb3BlcnR5ID0gdW5jdXJyeVRoaXMoe30uaGFzT3duUHJvcGVydHkpO1xuXG4vLyBgSGFzT3duUHJvcGVydHlgIGFic3RyYWN0IG9wZXJhdGlvblxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1oYXNvd25wcm9wZXJ0eVxuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1oYXNvd24gLS0gc2FmZVxubW9kdWxlLmV4cG9ydHMgPSBPYmplY3QuaGFzT3duIHx8IGZ1bmN0aW9uIGhhc093bihpdCwga2V5KSB7XG4gIHJldHVybiBoYXNPd25Qcm9wZXJ0eSh0b09iamVjdChpdCksIGtleSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xubW9kdWxlLmV4cG9ydHMgPSB7fTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBERVNDUklQVE9SUyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9kZXNjcmlwdG9ycycpO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG52YXIgY3JlYXRlRWxlbWVudCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9kb2N1bWVudC1jcmVhdGUtZWxlbWVudCcpO1xuXG4vLyBUaGFua3MgdG8gSUU4IGZvciBpdHMgZnVubnkgZGVmaW5lUHJvcGVydHlcbm1vZHVsZS5leHBvcnRzID0gIURFU0NSSVBUT1JTICYmICFmYWlscyhmdW5jdGlvbiAoKSB7XG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZGVmaW5lcHJvcGVydHkgLS0gcmVxdWlyZWQgZm9yIHRlc3RpbmdcbiAgcmV0dXJuIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShjcmVhdGVFbGVtZW50KCdkaXYnKSwgJ2EnLCB7XG4gICAgZ2V0OiBmdW5jdGlvbiAoKSB7IHJldHVybiA3OyB9XG4gIH0pLmEgIT0gNztcbn0pO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHVuY3VycnlUaGlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLXVuY3VycnktdGhpcycpO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG52YXIgY2xhc3NvZiA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9jbGFzc29mLXJhdycpO1xuXG52YXIgJE9iamVjdCA9IE9iamVjdDtcbnZhciBzcGxpdCA9IHVuY3VycnlUaGlzKCcnLnNwbGl0KTtcblxuLy8gZmFsbGJhY2sgZm9yIG5vbi1hcnJheS1saWtlIEVTMyBhbmQgbm9uLWVudW1lcmFibGUgb2xkIFY4IHN0cmluZ3Ncbm1vZHVsZS5leHBvcnRzID0gZmFpbHMoZnVuY3Rpb24gKCkge1xuICAvLyB0aHJvd3MgYW4gZXJyb3IgaW4gcmhpbm8sIHNlZSBodHRwczovL2dpdGh1Yi5jb20vbW96aWxsYS9yaGluby9pc3N1ZXMvMzQ2XG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wcm90b3R5cGUtYnVpbHRpbnMgLS0gc2FmZVxuICByZXR1cm4gISRPYmplY3QoJ3onKS5wcm9wZXJ0eUlzRW51bWVyYWJsZSgwKTtcbn0pID8gZnVuY3Rpb24gKGl0KSB7XG4gIHJldHVybiBjbGFzc29mKGl0KSA9PSAnU3RyaW5nJyA/IHNwbGl0KGl0LCAnJykgOiAkT2JqZWN0KGl0KTtcbn0gOiAkT2JqZWN0O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHVuY3VycnlUaGlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLXVuY3VycnktdGhpcycpO1xudmFyIGlzQ2FsbGFibGUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtY2FsbGFibGUnKTtcbnZhciBzdG9yZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9zaGFyZWQtc3RvcmUnKTtcblxudmFyIGZ1bmN0aW9uVG9TdHJpbmcgPSB1bmN1cnJ5VGhpcyhGdW5jdGlvbi50b1N0cmluZyk7XG5cbi8vIHRoaXMgaGVscGVyIGJyb2tlbiBpbiBgY29yZS1qc0AzLjQuMS0zLjQuNGAsIHNvIHdlIGNhbid0IHVzZSBgc2hhcmVkYCBoZWxwZXJcbmlmICghaXNDYWxsYWJsZShzdG9yZS5pbnNwZWN0U291cmNlKSkge1xuICBzdG9yZS5pbnNwZWN0U291cmNlID0gZnVuY3Rpb24gKGl0KSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uVG9TdHJpbmcoaXQpO1xuICB9O1xufVxuXG5tb2R1bGUuZXhwb3J0cyA9IHN0b3JlLmluc3BlY3RTb3VyY2U7XG4iLCIndXNlIHN0cmljdCc7XG52YXIgTkFUSVZFX1dFQUtfTUFQID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3dlYWstbWFwLWJhc2ljLWRldGVjdGlvbicpO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcbnZhciBpc09iamVjdCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1vYmplY3QnKTtcbnZhciBjcmVhdGVOb25FbnVtZXJhYmxlUHJvcGVydHkgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvY3JlYXRlLW5vbi1lbnVtZXJhYmxlLXByb3BlcnR5Jyk7XG52YXIgaGFzT3duID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2hhcy1vd24tcHJvcGVydHknKTtcbnZhciBzaGFyZWQgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvc2hhcmVkLXN0b3JlJyk7XG52YXIgc2hhcmVkS2V5ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3NoYXJlZC1rZXknKTtcbnZhciBoaWRkZW5LZXlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2hpZGRlbi1rZXlzJyk7XG5cbnZhciBPQkpFQ1RfQUxSRUFEWV9JTklUSUFMSVpFRCA9ICdPYmplY3QgYWxyZWFkeSBpbml0aWFsaXplZCc7XG52YXIgVHlwZUVycm9yID0gZ2xvYmFsLlR5cGVFcnJvcjtcbnZhciBXZWFrTWFwID0gZ2xvYmFsLldlYWtNYXA7XG52YXIgc2V0LCBnZXQsIGhhcztcblxudmFyIGVuZm9yY2UgPSBmdW5jdGlvbiAoaXQpIHtcbiAgcmV0dXJuIGhhcyhpdCkgPyBnZXQoaXQpIDogc2V0KGl0LCB7fSk7XG59O1xuXG52YXIgZ2V0dGVyRm9yID0gZnVuY3Rpb24gKFRZUEUpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uIChpdCkge1xuICAgIHZhciBzdGF0ZTtcbiAgICBpZiAoIWlzT2JqZWN0KGl0KSB8fCAoc3RhdGUgPSBnZXQoaXQpKS50eXBlICE9PSBUWVBFKSB7XG4gICAgICB0aHJvdyBUeXBlRXJyb3IoJ0luY29tcGF0aWJsZSByZWNlaXZlciwgJyArIFRZUEUgKyAnIHJlcXVpcmVkJyk7XG4gICAgfSByZXR1cm4gc3RhdGU7XG4gIH07XG59O1xuXG5pZiAoTkFUSVZFX1dFQUtfTUFQIHx8IHNoYXJlZC5zdGF0ZSkge1xuICB2YXIgc3RvcmUgPSBzaGFyZWQuc3RhdGUgfHwgKHNoYXJlZC5zdGF0ZSA9IG5ldyBXZWFrTWFwKCkpO1xuICAvKiBlc2xpbnQtZGlzYWJsZSBuby1zZWxmLWFzc2lnbiAtLSBwcm90b3R5cGUgbWV0aG9kcyBwcm90ZWN0aW9uICovXG4gIHN0b3JlLmdldCA9IHN0b3JlLmdldDtcbiAgc3RvcmUuaGFzID0gc3RvcmUuaGFzO1xuICBzdG9yZS5zZXQgPSBzdG9yZS5zZXQ7XG4gIC8qIGVzbGludC1lbmFibGUgbm8tc2VsZi1hc3NpZ24gLS0gcHJvdG90eXBlIG1ldGhvZHMgcHJvdGVjdGlvbiAqL1xuICBzZXQgPSBmdW5jdGlvbiAoaXQsIG1ldGFkYXRhKSB7XG4gICAgaWYgKHN0b3JlLmhhcyhpdCkpIHRocm93IFR5cGVFcnJvcihPQkpFQ1RfQUxSRUFEWV9JTklUSUFMSVpFRCk7XG4gICAgbWV0YWRhdGEuZmFjYWRlID0gaXQ7XG4gICAgc3RvcmUuc2V0KGl0LCBtZXRhZGF0YSk7XG4gICAgcmV0dXJuIG1ldGFkYXRhO1xuICB9O1xuICBnZXQgPSBmdW5jdGlvbiAoaXQpIHtcbiAgICByZXR1cm4gc3RvcmUuZ2V0KGl0KSB8fCB7fTtcbiAgfTtcbiAgaGFzID0gZnVuY3Rpb24gKGl0KSB7XG4gICAgcmV0dXJuIHN0b3JlLmhhcyhpdCk7XG4gIH07XG59IGVsc2Uge1xuICB2YXIgU1RBVEUgPSBzaGFyZWRLZXkoJ3N0YXRlJyk7XG4gIGhpZGRlbktleXNbU1RBVEVdID0gdHJ1ZTtcbiAgc2V0ID0gZnVuY3Rpb24gKGl0LCBtZXRhZGF0YSkge1xuICAgIGlmIChoYXNPd24oaXQsIFNUQVRFKSkgdGhyb3cgVHlwZUVycm9yKE9CSkVDVF9BTFJFQURZX0lOSVRJQUxJWkVEKTtcbiAgICBtZXRhZGF0YS5mYWNhZGUgPSBpdDtcbiAgICBjcmVhdGVOb25FbnVtZXJhYmxlUHJvcGVydHkoaXQsIFNUQVRFLCBtZXRhZGF0YSk7XG4gICAgcmV0dXJuIG1ldGFkYXRhO1xuICB9O1xuICBnZXQgPSBmdW5jdGlvbiAoaXQpIHtcbiAgICByZXR1cm4gaGFzT3duKGl0LCBTVEFURSkgPyBpdFtTVEFURV0gOiB7fTtcbiAgfTtcbiAgaGFzID0gZnVuY3Rpb24gKGl0KSB7XG4gICAgcmV0dXJuIGhhc093bihpdCwgU1RBVEUpO1xuICB9O1xufVxuXG5tb2R1bGUuZXhwb3J0cyA9IHtcbiAgc2V0OiBzZXQsXG4gIGdldDogZ2V0LFxuICBoYXM6IGhhcyxcbiAgZW5mb3JjZTogZW5mb3JjZSxcbiAgZ2V0dGVyRm9yOiBnZXR0ZXJGb3Jcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgY2xhc3NvZiA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9jbGFzc29mLXJhdycpO1xuXG4vLyBgSXNBcnJheWAgYWJzdHJhY3Qgb3BlcmF0aW9uXG4vLyBodHRwczovL3RjMzkuZXMvZWNtYTI2Mi8jc2VjLWlzYXJyYXlcbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1hcnJheS1pc2FycmF5IC0tIHNhZmVcbm1vZHVsZS5leHBvcnRzID0gQXJyYXkuaXNBcnJheSB8fCBmdW5jdGlvbiBpc0FycmF5KGFyZ3VtZW50KSB7XG4gIHJldHVybiBjbGFzc29mKGFyZ3VtZW50KSA9PSAnQXJyYXknO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciAkZG9jdW1lbnRBbGwgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZG9jdW1lbnQtYWxsJyk7XG5cbnZhciBkb2N1bWVudEFsbCA9ICRkb2N1bWVudEFsbC5hbGw7XG5cbi8vIGBJc0NhbGxhYmxlYCBhYnN0cmFjdCBvcGVyYXRpb25cbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtaXNjYWxsYWJsZVxubW9kdWxlLmV4cG9ydHMgPSAkZG9jdW1lbnRBbGwuSVNfSFRNTEREQSA/IGZ1bmN0aW9uIChhcmd1bWVudCkge1xuICByZXR1cm4gdHlwZW9mIGFyZ3VtZW50ID09ICdmdW5jdGlvbicgfHwgYXJndW1lbnQgPT09IGRvY3VtZW50QWxsO1xufSA6IGZ1bmN0aW9uIChhcmd1bWVudCkge1xuICByZXR1cm4gdHlwZW9mIGFyZ3VtZW50ID09ICdmdW5jdGlvbic7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG52YXIgaXNDYWxsYWJsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1jYWxsYWJsZScpO1xuXG52YXIgcmVwbGFjZW1lbnQgPSAvI3xcXC5wcm90b3R5cGVcXC4vO1xuXG52YXIgaXNGb3JjZWQgPSBmdW5jdGlvbiAoZmVhdHVyZSwgZGV0ZWN0aW9uKSB7XG4gIHZhciB2YWx1ZSA9IGRhdGFbbm9ybWFsaXplKGZlYXR1cmUpXTtcbiAgcmV0dXJuIHZhbHVlID09IFBPTFlGSUxMID8gdHJ1ZVxuICAgIDogdmFsdWUgPT0gTkFUSVZFID8gZmFsc2VcbiAgICA6IGlzQ2FsbGFibGUoZGV0ZWN0aW9uKSA/IGZhaWxzKGRldGVjdGlvbilcbiAgICA6ICEhZGV0ZWN0aW9uO1xufTtcblxudmFyIG5vcm1hbGl6ZSA9IGlzRm9yY2VkLm5vcm1hbGl6ZSA9IGZ1bmN0aW9uIChzdHJpbmcpIHtcbiAgcmV0dXJuIFN0cmluZyhzdHJpbmcpLnJlcGxhY2UocmVwbGFjZW1lbnQsICcuJykudG9Mb3dlckNhc2UoKTtcbn07XG5cbnZhciBkYXRhID0gaXNGb3JjZWQuZGF0YSA9IHt9O1xudmFyIE5BVElWRSA9IGlzRm9yY2VkLk5BVElWRSA9ICdOJztcbnZhciBQT0xZRklMTCA9IGlzRm9yY2VkLlBPTFlGSUxMID0gJ1AnO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGlzRm9yY2VkO1xuIiwiJ3VzZSBzdHJpY3QnO1xuLy8gd2UgY2FuJ3QgdXNlIGp1c3QgYGl0ID09IG51bGxgIHNpbmNlIG9mIGBkb2N1bWVudC5hbGxgIHNwZWNpYWwgY2FzZVxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1Jc0hUTUxEREEtaW50ZXJuYWwtc2xvdC1hZWNcbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGl0KSB7XG4gIHJldHVybiBpdCA9PT0gbnVsbCB8fCBpdCA9PT0gdW5kZWZpbmVkO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBpc0NhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLWNhbGxhYmxlJyk7XG52YXIgJGRvY3VtZW50QWxsID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2RvY3VtZW50LWFsbCcpO1xuXG52YXIgZG9jdW1lbnRBbGwgPSAkZG9jdW1lbnRBbGwuYWxsO1xuXG5tb2R1bGUuZXhwb3J0cyA9ICRkb2N1bWVudEFsbC5JU19IVE1MRERBID8gZnVuY3Rpb24gKGl0KSB7XG4gIHJldHVybiB0eXBlb2YgaXQgPT0gJ29iamVjdCcgPyBpdCAhPT0gbnVsbCA6IGlzQ2FsbGFibGUoaXQpIHx8IGl0ID09PSBkb2N1bWVudEFsbDtcbn0gOiBmdW5jdGlvbiAoaXQpIHtcbiAgcmV0dXJuIHR5cGVvZiBpdCA9PSAnb2JqZWN0JyA/IGl0ICE9PSBudWxsIDogaXNDYWxsYWJsZShpdCk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xubW9kdWxlLmV4cG9ydHMgPSBmYWxzZTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBnZXRCdWlsdEluID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2dldC1idWlsdC1pbicpO1xudmFyIGlzQ2FsbGFibGUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtY2FsbGFibGUnKTtcbnZhciBpc1Byb3RvdHlwZU9mID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL29iamVjdC1pcy1wcm90b3R5cGUtb2YnKTtcbnZhciBVU0VfU1lNQk9MX0FTX1VJRCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy91c2Utc3ltYm9sLWFzLXVpZCcpO1xuXG52YXIgJE9iamVjdCA9IE9iamVjdDtcblxubW9kdWxlLmV4cG9ydHMgPSBVU0VfU1lNQk9MX0FTX1VJRCA/IGZ1bmN0aW9uIChpdCkge1xuICByZXR1cm4gdHlwZW9mIGl0ID09ICdzeW1ib2wnO1xufSA6IGZ1bmN0aW9uIChpdCkge1xuICB2YXIgJFN5bWJvbCA9IGdldEJ1aWx0SW4oJ1N5bWJvbCcpO1xuICByZXR1cm4gaXNDYWxsYWJsZSgkU3ltYm9sKSAmJiBpc1Byb3RvdHlwZU9mKCRTeW1ib2wucHJvdG90eXBlLCAkT2JqZWN0KGl0KSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHRvTGVuZ3RoID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3RvLWxlbmd0aCcpO1xuXG4vLyBgTGVuZ3RoT2ZBcnJheUxpa2VgIGFic3RyYWN0IG9wZXJhdGlvblxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1sZW5ndGhvZmFycmF5bGlrZVxubW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAob2JqKSB7XG4gIHJldHVybiB0b0xlbmd0aChvYmoubGVuZ3RoKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgdW5jdXJyeVRoaXMgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZnVuY3Rpb24tdW5jdXJyeS10aGlzJyk7XG52YXIgZmFpbHMgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZmFpbHMnKTtcbnZhciBpc0NhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLWNhbGxhYmxlJyk7XG52YXIgaGFzT3duID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2hhcy1vd24tcHJvcGVydHknKTtcbnZhciBERVNDUklQVE9SUyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9kZXNjcmlwdG9ycycpO1xudmFyIENPTkZJR1VSQUJMRV9GVU5DVElPTl9OQU1FID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLW5hbWUnKS5DT05GSUdVUkFCTEU7XG52YXIgaW5zcGVjdFNvdXJjZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pbnNwZWN0LXNvdXJjZScpO1xudmFyIEludGVybmFsU3RhdGVNb2R1bGUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaW50ZXJuYWwtc3RhdGUnKTtcblxudmFyIGVuZm9yY2VJbnRlcm5hbFN0YXRlID0gSW50ZXJuYWxTdGF0ZU1vZHVsZS5lbmZvcmNlO1xudmFyIGdldEludGVybmFsU3RhdGUgPSBJbnRlcm5hbFN0YXRlTW9kdWxlLmdldDtcbnZhciAkU3RyaW5nID0gU3RyaW5nO1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1kZWZpbmVwcm9wZXJ0eSAtLSBzYWZlXG52YXIgZGVmaW5lUHJvcGVydHkgPSBPYmplY3QuZGVmaW5lUHJvcGVydHk7XG52YXIgc3RyaW5nU2xpY2UgPSB1bmN1cnJ5VGhpcygnJy5zbGljZSk7XG52YXIgcmVwbGFjZSA9IHVuY3VycnlUaGlzKCcnLnJlcGxhY2UpO1xudmFyIGpvaW4gPSB1bmN1cnJ5VGhpcyhbXS5qb2luKTtcblxudmFyIENPTkZJR1VSQUJMRV9MRU5HVEggPSBERVNDUklQVE9SUyAmJiAhZmFpbHMoZnVuY3Rpb24gKCkge1xuICByZXR1cm4gZGVmaW5lUHJvcGVydHkoZnVuY3Rpb24gKCkgeyAvKiBlbXB0eSAqLyB9LCAnbGVuZ3RoJywgeyB2YWx1ZTogOCB9KS5sZW5ndGggIT09IDg7XG59KTtcblxudmFyIFRFTVBMQVRFID0gU3RyaW5nKFN0cmluZykuc3BsaXQoJ1N0cmluZycpO1xuXG52YXIgbWFrZUJ1aWx0SW4gPSBtb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uICh2YWx1ZSwgbmFtZSwgb3B0aW9ucykge1xuICBpZiAoc3RyaW5nU2xpY2UoJFN0cmluZyhuYW1lKSwgMCwgNykgPT09ICdTeW1ib2woJykge1xuICAgIG5hbWUgPSAnWycgKyByZXBsYWNlKCRTdHJpbmcobmFtZSksIC9eU3ltYm9sXFwoKFteKV0qKVxcKS8sICckMScpICsgJ10nO1xuICB9XG4gIGlmIChvcHRpb25zICYmIG9wdGlvbnMuZ2V0dGVyKSBuYW1lID0gJ2dldCAnICsgbmFtZTtcbiAgaWYgKG9wdGlvbnMgJiYgb3B0aW9ucy5zZXR0ZXIpIG5hbWUgPSAnc2V0ICcgKyBuYW1lO1xuICBpZiAoIWhhc093bih2YWx1ZSwgJ25hbWUnKSB8fCAoQ09ORklHVVJBQkxFX0ZVTkNUSU9OX05BTUUgJiYgdmFsdWUubmFtZSAhPT0gbmFtZSkpIHtcbiAgICBpZiAoREVTQ1JJUFRPUlMpIGRlZmluZVByb3BlcnR5KHZhbHVlLCAnbmFtZScsIHsgdmFsdWU6IG5hbWUsIGNvbmZpZ3VyYWJsZTogdHJ1ZSB9KTtcbiAgICBlbHNlIHZhbHVlLm5hbWUgPSBuYW1lO1xuICB9XG4gIGlmIChDT05GSUdVUkFCTEVfTEVOR1RIICYmIG9wdGlvbnMgJiYgaGFzT3duKG9wdGlvbnMsICdhcml0eScpICYmIHZhbHVlLmxlbmd0aCAhPT0gb3B0aW9ucy5hcml0eSkge1xuICAgIGRlZmluZVByb3BlcnR5KHZhbHVlLCAnbGVuZ3RoJywgeyB2YWx1ZTogb3B0aW9ucy5hcml0eSB9KTtcbiAgfVxuICB0cnkge1xuICAgIGlmIChvcHRpb25zICYmIGhhc093bihvcHRpb25zLCAnY29uc3RydWN0b3InKSAmJiBvcHRpb25zLmNvbnN0cnVjdG9yKSB7XG4gICAgICBpZiAoREVTQ1JJUFRPUlMpIGRlZmluZVByb3BlcnR5KHZhbHVlLCAncHJvdG90eXBlJywgeyB3cml0YWJsZTogZmFsc2UgfSk7XG4gICAgLy8gaW4gVjggfiBDaHJvbWUgNTMsIHByb3RvdHlwZXMgb2Ygc29tZSBtZXRob2RzLCBsaWtlIGBBcnJheS5wcm90b3R5cGUudmFsdWVzYCwgYXJlIG5vbi13cml0YWJsZVxuICAgIH0gZWxzZSBpZiAodmFsdWUucHJvdG90eXBlKSB2YWx1ZS5wcm90b3R5cGUgPSB1bmRlZmluZWQ7XG4gIH0gY2F0Y2ggKGVycm9yKSB7IC8qIGVtcHR5ICovIH1cbiAgdmFyIHN0YXRlID0gZW5mb3JjZUludGVybmFsU3RhdGUodmFsdWUpO1xuICBpZiAoIWhhc093bihzdGF0ZSwgJ3NvdXJjZScpKSB7XG4gICAgc3RhdGUuc291cmNlID0gam9pbihURU1QTEFURSwgdHlwZW9mIG5hbWUgPT0gJ3N0cmluZycgPyBuYW1lIDogJycpO1xuICB9IHJldHVybiB2YWx1ZTtcbn07XG5cbi8vIGFkZCBmYWtlIEZ1bmN0aW9uI3RvU3RyaW5nIGZvciBjb3JyZWN0IHdvcmsgd3JhcHBlZCBtZXRob2RzIC8gY29uc3RydWN0b3JzIHdpdGggbWV0aG9kcyBsaWtlIExvRGFzaCBpc05hdGl2ZVxuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLWV4dGVuZC1uYXRpdmUgLS0gcmVxdWlyZWRcbkZ1bmN0aW9uLnByb3RvdHlwZS50b1N0cmluZyA9IG1ha2VCdWlsdEluKGZ1bmN0aW9uIHRvU3RyaW5nKCkge1xuICByZXR1cm4gaXNDYWxsYWJsZSh0aGlzKSAmJiBnZXRJbnRlcm5hbFN0YXRlKHRoaXMpLnNvdXJjZSB8fCBpbnNwZWN0U291cmNlKHRoaXMpO1xufSwgJ3RvU3RyaW5nJyk7XG4iLCIndXNlIHN0cmljdCc7XG52YXIgY2VpbCA9IE1hdGguY2VpbDtcbnZhciBmbG9vciA9IE1hdGguZmxvb3I7XG5cbi8vIGBNYXRoLnRydW5jYCBtZXRob2Rcbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtbWF0aC50cnVuY1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW1hdGgtdHJ1bmMgLS0gc2FmZVxubW9kdWxlLmV4cG9ydHMgPSBNYXRoLnRydW5jIHx8IGZ1bmN0aW9uIHRydW5jKHgpIHtcbiAgdmFyIG4gPSAreDtcbiAgcmV0dXJuIChuID4gMCA/IGZsb29yIDogY2VpbCkobik7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIERFU0NSSVBUT1JTID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Rlc2NyaXB0b3JzJyk7XG52YXIgSUU4X0RPTV9ERUZJTkUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaWU4LWRvbS1kZWZpbmUnKTtcbnZhciBWOF9QUk9UT1RZUEVfREVGSU5FX0JVRyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy92OC1wcm90b3R5cGUtZGVmaW5lLWJ1ZycpO1xudmFyIGFuT2JqZWN0ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2FuLW9iamVjdCcpO1xudmFyIHRvUHJvcGVydHlLZXkgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8tcHJvcGVydHkta2V5Jyk7XG5cbnZhciAkVHlwZUVycm9yID0gVHlwZUVycm9yO1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1kZWZpbmVwcm9wZXJ0eSAtLSBzYWZlXG52YXIgJGRlZmluZVByb3BlcnR5ID0gT2JqZWN0LmRlZmluZVByb3BlcnR5O1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1nZXRvd25wcm9wZXJ0eWRlc2NyaXB0b3IgLS0gc2FmZVxudmFyICRnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO1xudmFyIEVOVU1FUkFCTEUgPSAnZW51bWVyYWJsZSc7XG52YXIgQ09ORklHVVJBQkxFID0gJ2NvbmZpZ3VyYWJsZSc7XG52YXIgV1JJVEFCTEUgPSAnd3JpdGFibGUnO1xuXG4vLyBgT2JqZWN0LmRlZmluZVByb3BlcnR5YCBtZXRob2Rcbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtb2JqZWN0LmRlZmluZXByb3BlcnR5XG5leHBvcnRzLmYgPSBERVNDUklQVE9SUyA/IFY4X1BST1RPVFlQRV9ERUZJTkVfQlVHID8gZnVuY3Rpb24gZGVmaW5lUHJvcGVydHkoTywgUCwgQXR0cmlidXRlcykge1xuICBhbk9iamVjdChPKTtcbiAgUCA9IHRvUHJvcGVydHlLZXkoUCk7XG4gIGFuT2JqZWN0KEF0dHJpYnV0ZXMpO1xuICBpZiAodHlwZW9mIE8gPT09ICdmdW5jdGlvbicgJiYgUCA9PT0gJ3Byb3RvdHlwZScgJiYgJ3ZhbHVlJyBpbiBBdHRyaWJ1dGVzICYmIFdSSVRBQkxFIGluIEF0dHJpYnV0ZXMgJiYgIUF0dHJpYnV0ZXNbV1JJVEFCTEVdKSB7XG4gICAgdmFyIGN1cnJlbnQgPSAkZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKE8sIFApO1xuICAgIGlmIChjdXJyZW50ICYmIGN1cnJlbnRbV1JJVEFCTEVdKSB7XG4gICAgICBPW1BdID0gQXR0cmlidXRlcy52YWx1ZTtcbiAgICAgIEF0dHJpYnV0ZXMgPSB7XG4gICAgICAgIGNvbmZpZ3VyYWJsZTogQ09ORklHVVJBQkxFIGluIEF0dHJpYnV0ZXMgPyBBdHRyaWJ1dGVzW0NPTkZJR1VSQUJMRV0gOiBjdXJyZW50W0NPTkZJR1VSQUJMRV0sXG4gICAgICAgIGVudW1lcmFibGU6IEVOVU1FUkFCTEUgaW4gQXR0cmlidXRlcyA/IEF0dHJpYnV0ZXNbRU5VTUVSQUJMRV0gOiBjdXJyZW50W0VOVU1FUkFCTEVdLFxuICAgICAgICB3cml0YWJsZTogZmFsc2VcbiAgICAgIH07XG4gICAgfVxuICB9IHJldHVybiAkZGVmaW5lUHJvcGVydHkoTywgUCwgQXR0cmlidXRlcyk7XG59IDogJGRlZmluZVByb3BlcnR5IDogZnVuY3Rpb24gZGVmaW5lUHJvcGVydHkoTywgUCwgQXR0cmlidXRlcykge1xuICBhbk9iamVjdChPKTtcbiAgUCA9IHRvUHJvcGVydHlLZXkoUCk7XG4gIGFuT2JqZWN0KEF0dHJpYnV0ZXMpO1xuICBpZiAoSUU4X0RPTV9ERUZJTkUpIHRyeSB7XG4gICAgcmV0dXJuICRkZWZpbmVQcm9wZXJ0eShPLCBQLCBBdHRyaWJ1dGVzKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHsgLyogZW1wdHkgKi8gfVxuICBpZiAoJ2dldCcgaW4gQXR0cmlidXRlcyB8fCAnc2V0JyBpbiBBdHRyaWJ1dGVzKSB0aHJvdyAkVHlwZUVycm9yKCdBY2Nlc3NvcnMgbm90IHN1cHBvcnRlZCcpO1xuICBpZiAoJ3ZhbHVlJyBpbiBBdHRyaWJ1dGVzKSBPW1BdID0gQXR0cmlidXRlcy52YWx1ZTtcbiAgcmV0dXJuIE87XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIERFU0NSSVBUT1JTID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Rlc2NyaXB0b3JzJyk7XG52YXIgY2FsbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9mdW5jdGlvbi1jYWxsJyk7XG52YXIgcHJvcGVydHlJc0VudW1lcmFibGVNb2R1bGUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvb2JqZWN0LXByb3BlcnR5LWlzLWVudW1lcmFibGUnKTtcbnZhciBjcmVhdGVQcm9wZXJ0eURlc2NyaXB0b3IgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvY3JlYXRlLXByb3BlcnR5LWRlc2NyaXB0b3InKTtcbnZhciB0b0luZGV4ZWRPYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8taW5kZXhlZC1vYmplY3QnKTtcbnZhciB0b1Byb3BlcnR5S2V5ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3RvLXByb3BlcnR5LWtleScpO1xudmFyIGhhc093biA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9oYXMtb3duLXByb3BlcnR5Jyk7XG52YXIgSUU4X0RPTV9ERUZJTkUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaWU4LWRvbS1kZWZpbmUnKTtcblxuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGVzL25vLW9iamVjdC1nZXRvd25wcm9wZXJ0eWRlc2NyaXB0b3IgLS0gc2FmZVxudmFyICRnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yO1xuXG4vLyBgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcmAgbWV0aG9kXG4vLyBodHRwczovL3RjMzkuZXMvZWNtYTI2Mi8jc2VjLW9iamVjdC5nZXRvd25wcm9wZXJ0eWRlc2NyaXB0b3JcbmV4cG9ydHMuZiA9IERFU0NSSVBUT1JTID8gJGdldE93blByb3BlcnR5RGVzY3JpcHRvciA6IGZ1bmN0aW9uIGdldE93blByb3BlcnR5RGVzY3JpcHRvcihPLCBQKSB7XG4gIE8gPSB0b0luZGV4ZWRPYmplY3QoTyk7XG4gIFAgPSB0b1Byb3BlcnR5S2V5KFApO1xuICBpZiAoSUU4X0RPTV9ERUZJTkUpIHRyeSB7XG4gICAgcmV0dXJuICRnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoTywgUCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7IC8qIGVtcHR5ICovIH1cbiAgaWYgKGhhc093bihPLCBQKSkgcmV0dXJuIGNyZWF0ZVByb3BlcnR5RGVzY3JpcHRvcighY2FsbChwcm9wZXJ0eUlzRW51bWVyYWJsZU1vZHVsZS5mLCBPLCBQKSwgT1tQXSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGludGVybmFsT2JqZWN0S2V5cyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9vYmplY3Qta2V5cy1pbnRlcm5hbCcpO1xudmFyIGVudW1CdWdLZXlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2VudW0tYnVnLWtleXMnKTtcblxudmFyIGhpZGRlbktleXMgPSBlbnVtQnVnS2V5cy5jb25jYXQoJ2xlbmd0aCcsICdwcm90b3R5cGUnKTtcblxuLy8gYE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzYCBtZXRob2Rcbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtb2JqZWN0LmdldG93bnByb3BlcnR5bmFtZXNcbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZ2V0b3ducHJvcGVydHluYW1lcyAtLSBzYWZlXG5leHBvcnRzLmYgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyB8fCBmdW5jdGlvbiBnZXRPd25Qcm9wZXJ0eU5hbWVzKE8pIHtcbiAgcmV0dXJuIGludGVybmFsT2JqZWN0S2V5cyhPLCBoaWRkZW5LZXlzKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgZXMvbm8tb2JqZWN0LWdldG93bnByb3BlcnR5c3ltYm9scyAtLSBzYWZlXG5leHBvcnRzLmYgPSBPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHVuY3VycnlUaGlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLXVuY3VycnktdGhpcycpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IHVuY3VycnlUaGlzKHt9LmlzUHJvdG90eXBlT2YpO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHVuY3VycnlUaGlzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLXVuY3VycnktdGhpcycpO1xudmFyIGhhc093biA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9oYXMtb3duLXByb3BlcnR5Jyk7XG52YXIgdG9JbmRleGVkT2JqZWN0ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3RvLWluZGV4ZWQtb2JqZWN0Jyk7XG52YXIgaW5kZXhPZiA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9hcnJheS1pbmNsdWRlcycpLmluZGV4T2Y7XG52YXIgaGlkZGVuS2V5cyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9oaWRkZW4ta2V5cycpO1xuXG52YXIgcHVzaCA9IHVuY3VycnlUaGlzKFtdLnB1c2gpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChvYmplY3QsIG5hbWVzKSB7XG4gIHZhciBPID0gdG9JbmRleGVkT2JqZWN0KG9iamVjdCk7XG4gIHZhciBpID0gMDtcbiAgdmFyIHJlc3VsdCA9IFtdO1xuICB2YXIga2V5O1xuICBmb3IgKGtleSBpbiBPKSAhaGFzT3duKGhpZGRlbktleXMsIGtleSkgJiYgaGFzT3duKE8sIGtleSkgJiYgcHVzaChyZXN1bHQsIGtleSk7XG4gIC8vIERvbid0IGVudW0gYnVnICYgaGlkZGVuIGtleXNcbiAgd2hpbGUgKG5hbWVzLmxlbmd0aCA+IGkpIGlmIChoYXNPd24oTywga2V5ID0gbmFtZXNbaSsrXSkpIHtcbiAgICB+aW5kZXhPZihyZXN1bHQsIGtleSkgfHwgcHVzaChyZXN1bHQsIGtleSk7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgJHByb3BlcnR5SXNFbnVtZXJhYmxlID0ge30ucHJvcGVydHlJc0VudW1lcmFibGU7XG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgZXMvbm8tb2JqZWN0LWdldG93bnByb3BlcnR5ZGVzY3JpcHRvciAtLSBzYWZlXG52YXIgZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuLy8gTmFzaG9ybiB+IEpESzggYnVnXG52YXIgTkFTSE9STl9CVUcgPSBnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IgJiYgISRwcm9wZXJ0eUlzRW51bWVyYWJsZS5jYWxsKHsgMTogMiB9LCAxKTtcblxuLy8gYE9iamVjdC5wcm90b3R5cGUucHJvcGVydHlJc0VudW1lcmFibGVgIG1ldGhvZCBpbXBsZW1lbnRhdGlvblxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy1vYmplY3QucHJvdG90eXBlLnByb3BlcnR5aXNlbnVtZXJhYmxlXG5leHBvcnRzLmYgPSBOQVNIT1JOX0JVRyA/IGZ1bmN0aW9uIHByb3BlcnR5SXNFbnVtZXJhYmxlKFYpIHtcbiAgdmFyIGRlc2NyaXB0b3IgPSBnZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IodGhpcywgVik7XG4gIHJldHVybiAhIWRlc2NyaXB0b3IgJiYgZGVzY3JpcHRvci5lbnVtZXJhYmxlO1xufSA6ICRwcm9wZXJ0eUlzRW51bWVyYWJsZTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBjYWxsID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2Z1bmN0aW9uLWNhbGwnKTtcbnZhciBpc0NhbGxhYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLWNhbGxhYmxlJyk7XG52YXIgaXNPYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtb2JqZWN0Jyk7XG5cbnZhciAkVHlwZUVycm9yID0gVHlwZUVycm9yO1xuXG4vLyBgT3JkaW5hcnlUb1ByaW1pdGl2ZWAgYWJzdHJhY3Qgb3BlcmF0aW9uXG4vLyBodHRwczovL3RjMzkuZXMvZWNtYTI2Mi8jc2VjLW9yZGluYXJ5dG9wcmltaXRpdmVcbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGlucHV0LCBwcmVmKSB7XG4gIHZhciBmbiwgdmFsO1xuICBpZiAocHJlZiA9PT0gJ3N0cmluZycgJiYgaXNDYWxsYWJsZShmbiA9IGlucHV0LnRvU3RyaW5nKSAmJiAhaXNPYmplY3QodmFsID0gY2FsbChmbiwgaW5wdXQpKSkgcmV0dXJuIHZhbDtcbiAgaWYgKGlzQ2FsbGFibGUoZm4gPSBpbnB1dC52YWx1ZU9mKSAmJiAhaXNPYmplY3QodmFsID0gY2FsbChmbiwgaW5wdXQpKSkgcmV0dXJuIHZhbDtcbiAgaWYgKHByZWYgIT09ICdzdHJpbmcnICYmIGlzQ2FsbGFibGUoZm4gPSBpbnB1dC50b1N0cmluZykgJiYgIWlzT2JqZWN0KHZhbCA9IGNhbGwoZm4sIGlucHV0KSkpIHJldHVybiB2YWw7XG4gIHRocm93ICRUeXBlRXJyb3IoXCJDYW4ndCBjb252ZXJ0IG9iamVjdCB0byBwcmltaXRpdmUgdmFsdWVcIik7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGdldEJ1aWx0SW4gPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZ2V0LWJ1aWx0LWluJyk7XG52YXIgdW5jdXJyeVRoaXMgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZnVuY3Rpb24tdW5jdXJyeS10aGlzJyk7XG52YXIgZ2V0T3duUHJvcGVydHlOYW1lc01vZHVsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9vYmplY3QtZ2V0LW93bi1wcm9wZXJ0eS1uYW1lcycpO1xudmFyIGdldE93blByb3BlcnR5U3ltYm9sc01vZHVsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9vYmplY3QtZ2V0LW93bi1wcm9wZXJ0eS1zeW1ib2xzJyk7XG52YXIgYW5PYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvYW4tb2JqZWN0Jyk7XG5cbnZhciBjb25jYXQgPSB1bmN1cnJ5VGhpcyhbXS5jb25jYXQpO1xuXG4vLyBhbGwgb2JqZWN0IGtleXMsIGluY2x1ZGVzIG5vbi1lbnVtZXJhYmxlIGFuZCBzeW1ib2xzXG5tb2R1bGUuZXhwb3J0cyA9IGdldEJ1aWx0SW4oJ1JlZmxlY3QnLCAnb3duS2V5cycpIHx8IGZ1bmN0aW9uIG93bktleXMoaXQpIHtcbiAgdmFyIGtleXMgPSBnZXRPd25Qcm9wZXJ0eU5hbWVzTW9kdWxlLmYoYW5PYmplY3QoaXQpKTtcbiAgdmFyIGdldE93blByb3BlcnR5U3ltYm9scyA9IGdldE93blByb3BlcnR5U3ltYm9sc01vZHVsZS5mO1xuICByZXR1cm4gZ2V0T3duUHJvcGVydHlTeW1ib2xzID8gY29uY2F0KGtleXMsIGdldE93blByb3BlcnR5U3ltYm9scyhpdCkpIDoga2V5cztcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgaXNOdWxsT3JVbmRlZmluZWQgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtbnVsbC1vci11bmRlZmluZWQnKTtcblxudmFyICRUeXBlRXJyb3IgPSBUeXBlRXJyb3I7XG5cbi8vIGBSZXF1aXJlT2JqZWN0Q29lcmNpYmxlYCBhYnN0cmFjdCBvcGVyYXRpb25cbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtcmVxdWlyZW9iamVjdGNvZXJjaWJsZVxubW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAoaXQpIHtcbiAgaWYgKGlzTnVsbE9yVW5kZWZpbmVkKGl0KSkgdGhyb3cgJFR5cGVFcnJvcihcIkNhbid0IGNhbGwgbWV0aG9kIG9uIFwiICsgaXQpO1xuICByZXR1cm4gaXQ7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHNoYXJlZCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9zaGFyZWQnKTtcbnZhciB1aWQgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdWlkJyk7XG5cbnZhciBrZXlzID0gc2hhcmVkKCdrZXlzJyk7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGtleSkge1xuICByZXR1cm4ga2V5c1trZXldIHx8IChrZXlzW2tleV0gPSB1aWQoa2V5KSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcbnZhciBkZWZpbmVHbG9iYWxQcm9wZXJ0eSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9kZWZpbmUtZ2xvYmFsLXByb3BlcnR5Jyk7XG5cbnZhciBTSEFSRUQgPSAnX19jb3JlLWpzX3NoYXJlZF9fJztcbnZhciBzdG9yZSA9IGdsb2JhbFtTSEFSRURdIHx8IGRlZmluZUdsb2JhbFByb3BlcnR5KFNIQVJFRCwge30pO1xuXG5tb2R1bGUuZXhwb3J0cyA9IHN0b3JlO1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIElTX1BVUkUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtcHVyZScpO1xudmFyIHN0b3JlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3NoYXJlZC1zdG9yZScpO1xuXG4obW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAoa2V5LCB2YWx1ZSkge1xuICByZXR1cm4gc3RvcmVba2V5XSB8fCAoc3RvcmVba2V5XSA9IHZhbHVlICE9PSB1bmRlZmluZWQgPyB2YWx1ZSA6IHt9KTtcbn0pKCd2ZXJzaW9ucycsIFtdKS5wdXNoKHtcbiAgdmVyc2lvbjogJzMuMzIuMCcsXG4gIG1vZGU6IElTX1BVUkUgPyAncHVyZScgOiAnZ2xvYmFsJyxcbiAgY29weXJpZ2h0OiAnwqkgMjAxNC0yMDIzIERlbmlzIFB1c2hrYXJldiAoemxvaXJvY2sucnUpJyxcbiAgbGljZW5zZTogJ2h0dHBzOi8vZ2l0aHViLmNvbS96bG9pcm9jay9jb3JlLWpzL2Jsb2IvdjMuMzIuMC9MSUNFTlNFJyxcbiAgc291cmNlOiAnaHR0cHM6Ly9naXRodWIuY29tL3psb2lyb2NrL2NvcmUtanMnXG59KTtcbiIsIid1c2Ugc3RyaWN0Jztcbi8qIGVzbGludC1kaXNhYmxlIGVzL25vLXN5bWJvbCAtLSByZXF1aXJlZCBmb3IgdGVzdGluZyAqL1xudmFyIFY4X1ZFUlNJT04gPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZW5naW5lLXY4LXZlcnNpb24nKTtcbnZhciBmYWlscyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9mYWlscycpO1xudmFyIGdsb2JhbCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nbG9iYWwnKTtcblxudmFyICRTdHJpbmcgPSBnbG9iYWwuU3RyaW5nO1xuXG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgZXMvbm8tb2JqZWN0LWdldG93bnByb3BlcnR5c3ltYm9scyAtLSByZXF1aXJlZCBmb3IgdGVzdGluZ1xubW9kdWxlLmV4cG9ydHMgPSAhIU9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMgJiYgIWZhaWxzKGZ1bmN0aW9uICgpIHtcbiAgdmFyIHN5bWJvbCA9IFN5bWJvbCgpO1xuICAvLyBDaHJvbWUgMzggU3ltYm9sIGhhcyBpbmNvcnJlY3QgdG9TdHJpbmcgY29udmVyc2lvblxuICAvLyBgZ2V0LW93bi1wcm9wZXJ0eS1zeW1ib2xzYCBwb2x5ZmlsbCBzeW1ib2xzIGNvbnZlcnRlZCB0byBvYmplY3QgYXJlIG5vdCBTeW1ib2wgaW5zdGFuY2VzXG4gIC8vIG5iOiBEbyBub3QgY2FsbCBgU3RyaW5nYCBkaXJlY3RseSB0byBhdm9pZCB0aGlzIGJlaW5nIG9wdGltaXplZCBvdXQgdG8gYHN5bWJvbCsnJ2Agd2hpY2ggd2lsbCxcbiAgLy8gb2YgY291cnNlLCBmYWlsLlxuICByZXR1cm4gISRTdHJpbmcoc3ltYm9sKSB8fCAhKE9iamVjdChzeW1ib2wpIGluc3RhbmNlb2YgU3ltYm9sKSB8fFxuICAgIC8vIENocm9tZSAzOC00MCBzeW1ib2xzIGFyZSBub3QgaW5oZXJpdGVkIGZyb20gRE9NIGNvbGxlY3Rpb25zIHByb3RvdHlwZXMgdG8gaW5zdGFuY2VzXG4gICAgIVN5bWJvbC5zaGFtICYmIFY4X1ZFUlNJT04gJiYgVjhfVkVSU0lPTiA8IDQxO1xufSk7XG4iLCIndXNlIHN0cmljdCc7XG52YXIgdG9JbnRlZ2VyT3JJbmZpbml0eSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy90by1pbnRlZ2VyLW9yLWluZmluaXR5Jyk7XG5cbnZhciBtYXggPSBNYXRoLm1heDtcbnZhciBtaW4gPSBNYXRoLm1pbjtcblxuLy8gSGVscGVyIGZvciBhIHBvcHVsYXIgcmVwZWF0aW5nIGNhc2Ugb2YgdGhlIHNwZWM6XG4vLyBMZXQgaW50ZWdlciBiZSA/IFRvSW50ZWdlcihpbmRleCkuXG4vLyBJZiBpbnRlZ2VyIDwgMCwgbGV0IHJlc3VsdCBiZSBtYXgoKGxlbmd0aCArIGludGVnZXIpLCAwKTsgZWxzZSBsZXQgcmVzdWx0IGJlIG1pbihpbnRlZ2VyLCBsZW5ndGgpLlxubW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAoaW5kZXgsIGxlbmd0aCkge1xuICB2YXIgaW50ZWdlciA9IHRvSW50ZWdlck9ySW5maW5pdHkoaW5kZXgpO1xuICByZXR1cm4gaW50ZWdlciA8IDAgPyBtYXgoaW50ZWdlciArIGxlbmd0aCwgMCkgOiBtaW4oaW50ZWdlciwgbGVuZ3RoKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG4vLyB0b09iamVjdCB3aXRoIGZhbGxiYWNrIGZvciBub24tYXJyYXktbGlrZSBFUzMgc3RyaW5nc1xudmFyIEluZGV4ZWRPYmplY3QgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaW5kZXhlZC1vYmplY3QnKTtcbnZhciByZXF1aXJlT2JqZWN0Q29lcmNpYmxlID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3JlcXVpcmUtb2JqZWN0LWNvZXJjaWJsZScpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChpdCkge1xuICByZXR1cm4gSW5kZXhlZE9iamVjdChyZXF1aXJlT2JqZWN0Q29lcmNpYmxlKGl0KSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHRydW5jID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL21hdGgtdHJ1bmMnKTtcblxuLy8gYFRvSW50ZWdlck9ySW5maW5pdHlgIGFic3RyYWN0IG9wZXJhdGlvblxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy10b2ludGVnZXJvcmluZmluaXR5XG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChhcmd1bWVudCkge1xuICB2YXIgbnVtYmVyID0gK2FyZ3VtZW50O1xuICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tc2VsZi1jb21wYXJlIC0tIE5hTiBjaGVja1xuICByZXR1cm4gbnVtYmVyICE9PSBudW1iZXIgfHwgbnVtYmVyID09PSAwID8gMCA6IHRydW5jKG51bWJlcik7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIHRvSW50ZWdlck9ySW5maW5pdHkgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8taW50ZWdlci1vci1pbmZpbml0eScpO1xuXG52YXIgbWluID0gTWF0aC5taW47XG5cbi8vIGBUb0xlbmd0aGAgYWJzdHJhY3Qgb3BlcmF0aW9uXG4vLyBodHRwczovL3RjMzkuZXMvZWNtYTI2Mi8jc2VjLXRvbGVuZ3RoXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChhcmd1bWVudCkge1xuICByZXR1cm4gYXJndW1lbnQgPiAwID8gbWluKHRvSW50ZWdlck9ySW5maW5pdHkoYXJndW1lbnQpLCAweDFGRkZGRkZGRkZGRkZGKSA6IDA7IC8vIDIgKiogNTMgLSAxID09IDkwMDcxOTkyNTQ3NDA5OTFcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgcmVxdWlyZU9iamVjdENvZXJjaWJsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9yZXF1aXJlLW9iamVjdC1jb2VyY2libGUnKTtcblxudmFyICRPYmplY3QgPSBPYmplY3Q7XG5cbi8vIGBUb09iamVjdGAgYWJzdHJhY3Qgb3BlcmF0aW9uXG4vLyBodHRwczovL3RjMzkuZXMvZWNtYTI2Mi8jc2VjLXRvb2JqZWN0XG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChhcmd1bWVudCkge1xuICByZXR1cm4gJE9iamVjdChyZXF1aXJlT2JqZWN0Q29lcmNpYmxlKGFyZ3VtZW50KSk7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyIGNhbGwgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZnVuY3Rpb24tY2FsbCcpO1xudmFyIGlzT2JqZWN0ID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLW9iamVjdCcpO1xudmFyIGlzU3ltYm9sID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2lzLXN5bWJvbCcpO1xudmFyIGdldE1ldGhvZCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9nZXQtbWV0aG9kJyk7XG52YXIgb3JkaW5hcnlUb1ByaW1pdGl2ZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9vcmRpbmFyeS10by1wcmltaXRpdmUnKTtcbnZhciB3ZWxsS25vd25TeW1ib2wgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvd2VsbC1rbm93bi1zeW1ib2wnKTtcblxudmFyICRUeXBlRXJyb3IgPSBUeXBlRXJyb3I7XG52YXIgVE9fUFJJTUlUSVZFID0gd2VsbEtub3duU3ltYm9sKCd0b1ByaW1pdGl2ZScpO1xuXG4vLyBgVG9QcmltaXRpdmVgIGFic3RyYWN0IG9wZXJhdGlvblxuLy8gaHR0cHM6Ly90YzM5LmVzL2VjbWEyNjIvI3NlYy10b3ByaW1pdGl2ZVxubW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAoaW5wdXQsIHByZWYpIHtcbiAgaWYgKCFpc09iamVjdChpbnB1dCkgfHwgaXNTeW1ib2woaW5wdXQpKSByZXR1cm4gaW5wdXQ7XG4gIHZhciBleG90aWNUb1ByaW0gPSBnZXRNZXRob2QoaW5wdXQsIFRPX1BSSU1JVElWRSk7XG4gIHZhciByZXN1bHQ7XG4gIGlmIChleG90aWNUb1ByaW0pIHtcbiAgICBpZiAocHJlZiA9PT0gdW5kZWZpbmVkKSBwcmVmID0gJ2RlZmF1bHQnO1xuICAgIHJlc3VsdCA9IGNhbGwoZXhvdGljVG9QcmltLCBpbnB1dCwgcHJlZik7XG4gICAgaWYgKCFpc09iamVjdChyZXN1bHQpIHx8IGlzU3ltYm9sKHJlc3VsdCkpIHJldHVybiByZXN1bHQ7XG4gICAgdGhyb3cgJFR5cGVFcnJvcihcIkNhbid0IGNvbnZlcnQgb2JqZWN0IHRvIHByaW1pdGl2ZSB2YWx1ZVwiKTtcbiAgfVxuICBpZiAocHJlZiA9PT0gdW5kZWZpbmVkKSBwcmVmID0gJ251bWJlcic7XG4gIHJldHVybiBvcmRpbmFyeVRvUHJpbWl0aXZlKGlucHV0LCBwcmVmKTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgdG9QcmltaXRpdmUgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvdG8tcHJpbWl0aXZlJyk7XG52YXIgaXNTeW1ib2wgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaXMtc3ltYm9sJyk7XG5cbi8vIGBUb1Byb3BlcnR5S2V5YCBhYnN0cmFjdCBvcGVyYXRpb25cbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtdG9wcm9wZXJ0eWtleVxubW9kdWxlLmV4cG9ydHMgPSBmdW5jdGlvbiAoYXJndW1lbnQpIHtcbiAgdmFyIGtleSA9IHRvUHJpbWl0aXZlKGFyZ3VtZW50LCAnc3RyaW5nJyk7XG4gIHJldHVybiBpc1N5bWJvbChrZXkpID8ga2V5IDoga2V5ICsgJyc7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xudmFyICRTdHJpbmcgPSBTdHJpbmc7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGFyZ3VtZW50KSB7XG4gIHRyeSB7XG4gICAgcmV0dXJuICRTdHJpbmcoYXJndW1lbnQpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJldHVybiAnT2JqZWN0JztcbiAgfVxufTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciB1bmN1cnJ5VGhpcyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9mdW5jdGlvbi11bmN1cnJ5LXRoaXMnKTtcblxudmFyIGlkID0gMDtcbnZhciBwb3N0Zml4ID0gTWF0aC5yYW5kb20oKTtcbnZhciB0b1N0cmluZyA9IHVuY3VycnlUaGlzKDEuMC50b1N0cmluZyk7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKGtleSkge1xuICByZXR1cm4gJ1N5bWJvbCgnICsgKGtleSA9PT0gdW5kZWZpbmVkID8gJycgOiBrZXkpICsgJylfJyArIHRvU3RyaW5nKCsraWQgKyBwb3N0Zml4LCAzNik7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xuLyogZXNsaW50LWRpc2FibGUgZXMvbm8tc3ltYm9sIC0tIHJlcXVpcmVkIGZvciB0ZXN0aW5nICovXG52YXIgTkFUSVZFX1NZTUJPTCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9zeW1ib2wtY29uc3RydWN0b3ItZGV0ZWN0aW9uJyk7XG5cbm1vZHVsZS5leHBvcnRzID0gTkFUSVZFX1NZTUJPTFxuICAmJiAhU3ltYm9sLnNoYW1cbiAgJiYgdHlwZW9mIFN5bWJvbC5pdGVyYXRvciA9PSAnc3ltYm9sJztcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBERVNDUklQVE9SUyA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9kZXNjcmlwdG9ycycpO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG5cbi8vIFY4IH4gQ2hyb21lIDM2LVxuLy8gaHR0cHM6Ly9idWdzLmNocm9taXVtLm9yZy9wL3Y4L2lzc3Vlcy9kZXRhaWw/aWQ9MzMzNFxubW9kdWxlLmV4cG9ydHMgPSBERVNDUklQVE9SUyAmJiBmYWlscyhmdW5jdGlvbiAoKSB7XG4gIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZGVmaW5lcHJvcGVydHkgLS0gcmVxdWlyZWQgZm9yIHRlc3RpbmdcbiAgcmV0dXJuIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShmdW5jdGlvbiAoKSB7IC8qIGVtcHR5ICovIH0sICdwcm90b3R5cGUnLCB7XG4gICAgdmFsdWU6IDQyLFxuICAgIHdyaXRhYmxlOiBmYWxzZVxuICB9KS5wcm90b3R5cGUgIT0gNDI7XG59KTtcbiIsIid1c2Ugc3RyaWN0JztcbnZhciBnbG9iYWwgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZ2xvYmFsJyk7XG52YXIgaXNDYWxsYWJsZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9pcy1jYWxsYWJsZScpO1xuXG52YXIgV2Vha01hcCA9IGdsb2JhbC5XZWFrTWFwO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGlzQ2FsbGFibGUoV2Vha01hcCkgJiYgL25hdGl2ZSBjb2RlLy50ZXN0KFN0cmluZyhXZWFrTWFwKSk7XG4iLCIndXNlIHN0cmljdCc7XG52YXIgZ2xvYmFsID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2dsb2JhbCcpO1xudmFyIHNoYXJlZCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9zaGFyZWQnKTtcbnZhciBoYXNPd24gPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvaGFzLW93bi1wcm9wZXJ0eScpO1xudmFyIHVpZCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy91aWQnKTtcbnZhciBOQVRJVkVfU1lNQk9MID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL3N5bWJvbC1jb25zdHJ1Y3Rvci1kZXRlY3Rpb24nKTtcbnZhciBVU0VfU1lNQk9MX0FTX1VJRCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy91c2Utc3ltYm9sLWFzLXVpZCcpO1xuXG52YXIgU3ltYm9sID0gZ2xvYmFsLlN5bWJvbDtcbnZhciBXZWxsS25vd25TeW1ib2xzU3RvcmUgPSBzaGFyZWQoJ3drcycpO1xudmFyIGNyZWF0ZVdlbGxLbm93blN5bWJvbCA9IFVTRV9TWU1CT0xfQVNfVUlEID8gU3ltYm9sWydmb3InXSB8fCBTeW1ib2wgOiBTeW1ib2wgJiYgU3ltYm9sLndpdGhvdXRTZXR0ZXIgfHwgdWlkO1xuXG5tb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uIChuYW1lKSB7XG4gIGlmICghaGFzT3duKFdlbGxLbm93blN5bWJvbHNTdG9yZSwgbmFtZSkpIHtcbiAgICBXZWxsS25vd25TeW1ib2xzU3RvcmVbbmFtZV0gPSBOQVRJVkVfU1lNQk9MICYmIGhhc093bihTeW1ib2wsIG5hbWUpXG4gICAgICA/IFN5bWJvbFtuYW1lXVxuICAgICAgOiBjcmVhdGVXZWxsS25vd25TeW1ib2woJ1N5bWJvbC4nICsgbmFtZSk7XG4gIH0gcmV0dXJuIFdlbGxLbm93blN5bWJvbHNTdG9yZVtuYW1lXTtcbn07XG4iLCIndXNlIHN0cmljdCc7XG52YXIgJCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9leHBvcnQnKTtcbnZhciB0b09iamVjdCA9IHJlcXVpcmUoJy4uL2ludGVybmFscy90by1vYmplY3QnKTtcbnZhciBsZW5ndGhPZkFycmF5TGlrZSA9IHJlcXVpcmUoJy4uL2ludGVybmFscy9sZW5ndGgtb2YtYXJyYXktbGlrZScpO1xudmFyIHNldEFycmF5TGVuZ3RoID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2FycmF5LXNldC1sZW5ndGgnKTtcbnZhciBkb2VzTm90RXhjZWVkU2FmZUludGVnZXIgPSByZXF1aXJlKCcuLi9pbnRlcm5hbHMvZG9lcy1ub3QtZXhjZWVkLXNhZmUtaW50ZWdlcicpO1xudmFyIGZhaWxzID0gcmVxdWlyZSgnLi4vaW50ZXJuYWxzL2ZhaWxzJyk7XG5cbnZhciBJTkNPUlJFQ1RfVE9fTEVOR1RIID0gZmFpbHMoZnVuY3Rpb24gKCkge1xuICByZXR1cm4gW10ucHVzaC5jYWxsKHsgbGVuZ3RoOiAweDEwMDAwMDAwMCB9LCAxKSAhPT0gNDI5NDk2NzI5Nztcbn0pO1xuXG4vLyBWOCBhbmQgU2FmYXJpIDw9IDE1LjQsIEZGIDwgMjMgdGhyb3dzIEludGVybmFsRXJyb3Jcbi8vIGh0dHBzOi8vYnVncy5jaHJvbWl1bS5vcmcvcC92OC9pc3N1ZXMvZGV0YWlsP2lkPTEyNjgxXG52YXIgcHJvcGVyRXJyb3JPbk5vbldyaXRhYmxlTGVuZ3RoID0gZnVuY3Rpb24gKCkge1xuICB0cnkge1xuICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBlcy9uby1vYmplY3QtZGVmaW5lcHJvcGVydHkgLS0gc2FmZVxuICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShbXSwgJ2xlbmd0aCcsIHsgd3JpdGFibGU6IGZhbHNlIH0pLnB1c2goKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBUeXBlRXJyb3I7XG4gIH1cbn07XG5cbnZhciBGT1JDRUQgPSBJTkNPUlJFQ1RfVE9fTEVOR1RIIHx8ICFwcm9wZXJFcnJvck9uTm9uV3JpdGFibGVMZW5ndGgoKTtcblxuLy8gYEFycmF5LnByb3RvdHlwZS5wdXNoYCBtZXRob2Rcbi8vIGh0dHBzOi8vdGMzOS5lcy9lY21hMjYyLyNzZWMtYXJyYXkucHJvdG90eXBlLnB1c2hcbiQoeyB0YXJnZXQ6ICdBcnJheScsIHByb3RvOiB0cnVlLCBhcml0eTogMSwgZm9yY2VkOiBGT1JDRUQgfSwge1xuICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tdW51c2VkLXZhcnMgLS0gcmVxdWlyZWQgZm9yIGAubGVuZ3RoYFxuICBwdXNoOiBmdW5jdGlvbiBwdXNoKGl0ZW0pIHtcbiAgICB2YXIgTyA9IHRvT2JqZWN0KHRoaXMpO1xuICAgIHZhciBsZW4gPSBsZW5ndGhPZkFycmF5TGlrZShPKTtcbiAgICB2YXIgYXJnQ291bnQgPSBhcmd1bWVudHMubGVuZ3RoO1xuICAgIGRvZXNOb3RFeGNlZWRTYWZlSW50ZWdlcihsZW4gKyBhcmdDb3VudCk7XG4gICAgZm9yICh2YXIgaSA9IDA7IGkgPCBhcmdDb3VudDsgaSsrKSB7XG4gICAgICBPW2xlbl0gPSBhcmd1bWVudHNbaV07XG4gICAgICBsZW4rKztcbiAgICB9XG4gICAgc2V0QXJyYXlMZW5ndGgoTywgbGVuKTtcbiAgICByZXR1cm4gbGVuO1xuICB9XG59KTtcbiIsIi8vIFRoZSBtb2R1bGUgY2FjaGVcbnZhciBfX3dlYnBhY2tfbW9kdWxlX2NhY2hlX18gPSB7fTtcblxuLy8gVGhlIHJlcXVpcmUgZnVuY3Rpb25cbmZ1bmN0aW9uIF9fd2VicGFja19yZXF1aXJlX18obW9kdWxlSWQpIHtcblx0Ly8gQ2hlY2sgaWYgbW9kdWxlIGlzIGluIGNhY2hlXG5cdHZhciBjYWNoZWRNb2R1bGUgPSBfX3dlYnBhY2tfbW9kdWxlX2NhY2hlX19bbW9kdWxlSWRdO1xuXHRpZiAoY2FjaGVkTW9kdWxlICE9PSB1bmRlZmluZWQpIHtcblx0XHRyZXR1cm4gY2FjaGVkTW9kdWxlLmV4cG9ydHM7XG5cdH1cblx0Ly8gQ3JlYXRlIGEgbmV3IG1vZHVsZSAoYW5kIHB1dCBpdCBpbnRvIHRoZSBjYWNoZSlcblx0dmFyIG1vZHVsZSA9IF9fd2VicGFja19tb2R1bGVfY2FjaGVfX1ttb2R1bGVJZF0gPSB7XG5cdFx0Ly8gbm8gbW9kdWxlLmlkIG5lZWRlZFxuXHRcdC8vIG5vIG1vZHVsZS5sb2FkZWQgbmVlZGVkXG5cdFx0ZXhwb3J0czoge31cblx0fTtcblxuXHQvLyBFeGVjdXRlIHRoZSBtb2R1bGUgZnVuY3Rpb25cblx0X193ZWJwYWNrX21vZHVsZXNfX1ttb2R1bGVJZF0uY2FsbChtb2R1bGUuZXhwb3J0cywgbW9kdWxlLCBtb2R1bGUuZXhwb3J0cywgX193ZWJwYWNrX3JlcXVpcmVfXyk7XG5cblx0Ly8gUmV0dXJuIHRoZSBleHBvcnRzIG9mIHRoZSBtb2R1bGVcblx0cmV0dXJuIG1vZHVsZS5leHBvcnRzO1xufVxuXG4iLCIvLyBnZXREZWZhdWx0RXhwb3J0IGZ1bmN0aW9uIGZvciBjb21wYXRpYmlsaXR5IHdpdGggbm9uLWhhcm1vbnkgbW9kdWxlc1xuX193ZWJwYWNrX3JlcXVpcmVfXy5uID0gZnVuY3Rpb24obW9kdWxlKSB7XG5cdHZhciBnZXR0ZXIgPSBtb2R1bGUgJiYgbW9kdWxlLl9fZXNNb2R1bGUgP1xuXHRcdGZ1bmN0aW9uKCkgeyByZXR1cm4gbW9kdWxlWydkZWZhdWx0J107IH0gOlxuXHRcdGZ1bmN0aW9uKCkgeyByZXR1cm4gbW9kdWxlOyB9O1xuXHRfX3dlYnBhY2tfcmVxdWlyZV9fLmQoZ2V0dGVyLCB7IGE6IGdldHRlciB9KTtcblx0cmV0dXJuIGdldHRlcjtcbn07IiwiLy8gZGVmaW5lIGdldHRlciBmdW5jdGlvbnMgZm9yIGhhcm1vbnkgZXhwb3J0c1xuX193ZWJwYWNrX3JlcXVpcmVfXy5kID0gZnVuY3Rpb24oZXhwb3J0cywgZGVmaW5pdGlvbikge1xuXHRmb3IodmFyIGtleSBpbiBkZWZpbml0aW9uKSB7XG5cdFx0aWYoX193ZWJwYWNrX3JlcXVpcmVfXy5vKGRlZmluaXRpb24sIGtleSkgJiYgIV9fd2VicGFja19yZXF1aXJlX18ubyhleHBvcnRzLCBrZXkpKSB7XG5cdFx0XHRPYmplY3QuZGVmaW5lUHJvcGVydHkoZXhwb3J0cywga2V5LCB7IGVudW1lcmFibGU6IHRydWUsIGdldDogZGVmaW5pdGlvbltrZXldIH0pO1xuXHRcdH1cblx0fVxufTsiLCJfX3dlYnBhY2tfcmVxdWlyZV9fLmcgPSAoZnVuY3Rpb24oKSB7XG5cdGlmICh0eXBlb2YgZ2xvYmFsVGhpcyA9PT0gJ29iamVjdCcpIHJldHVybiBnbG9iYWxUaGlzO1xuXHR0cnkge1xuXHRcdHJldHVybiB0aGlzIHx8IG5ldyBGdW5jdGlvbigncmV0dXJuIHRoaXMnKSgpO1xuXHR9IGNhdGNoIChlKSB7XG5cdFx0aWYgKHR5cGVvZiB3aW5kb3cgPT09ICdvYmplY3QnKSByZXR1cm4gd2luZG93O1xuXHR9XG59KSgpOyIsIl9fd2VicGFja19yZXF1aXJlX18ubyA9IGZ1bmN0aW9uKG9iaiwgcHJvcCkgeyByZXR1cm4gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKG9iaiwgcHJvcCk7IH0iLCIvLyBkZWZpbmUgX19lc01vZHVsZSBvbiBleHBvcnRzXG5fX3dlYnBhY2tfcmVxdWlyZV9fLnIgPSBmdW5jdGlvbihleHBvcnRzKSB7XG5cdGlmKHR5cGVvZiBTeW1ib2wgIT09ICd1bmRlZmluZWQnICYmIFN5bWJvbC50b1N0cmluZ1RhZykge1xuXHRcdE9iamVjdC5kZWZpbmVQcm9wZXJ0eShleHBvcnRzLCBTeW1ib2wudG9TdHJpbmdUYWcsIHsgdmFsdWU6ICdNb2R1bGUnIH0pO1xuXHR9XG5cdE9iamVjdC5kZWZpbmVQcm9wZXJ0eShleHBvcnRzLCAnX19lc01vZHVsZScsIHsgdmFsdWU6IHRydWUgfSk7XG59OyIsImltcG9ydCB7IGNyZWF0ZU5vdGVCb3hIdG1sIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9ub3RlLWJveC9tYWluXCI7XG5pbXBvcnQgeyBzaG93Tm90ZSB9IGZyb20gXCJAL2VudHJ5L2NvbnRlbnQvbm90ZS9zaG93LW5vdGVcIjtcbmltcG9ydCB7IGNyZWF0ZUNoYXRHcHRCb3hIdG1sIH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9jaGF0Z3B0LWJveC9tYWluXCI7XG5pbXBvcnQgeyBzaG93Qm94IH0gZnJvbSBcIkAvZW50cnkvY29udGVudC9jaGF0LWdwdC9zaG93LWJveFwiO1xuaW1wb3J0IHtcbiAgbm90ZUhpZ2hsaWdodE9ic2VydmVyLFxuICBub3RlSGlnaGxpZ2h0UHJvZ3Jlc3MsXG59IGZyb20gXCJAL2VudHJ5L2NvbnRlbnQvbm90ZS9ub3RlLWhpZ2hsaWdodFwiO1xuaW1wb3J0IHtcbiAgaGlnaGxpZ2h0U2VsZWN0aW9uVGV4dCxcbiAgaGlnaGxpZ2h0U2hvcnRjdXQsXG59IGZyb20gXCJAL2VudHJ5L2NvbnRlbnQvaGlnaGxpZ2h0L2hpZ2hsaWdodFwiO1xuXG4vLyBjaGVjayBkb2N1bWVudCByZWFkeVxuY29uc3QgX3RpZCA9IHNldEludGVydmFsKCgpID0+IHtcbiAgaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgIT09IFwiY29tcGxldGVcIikge1xuICAgIHJldHVybjtcbiAgfVxuICAvLyBkb2N1bWVudCByZWFkeVxuICBjbGVhckludGVydmFsKF90aWQpO1xuICBfaW5pdCgpLnRoZW4oKTtcbn0sIDEwMDApO1xuXG5hc3luYyBmdW5jdGlvbiBfaW5pdCgpIHtcbiAgYXdhaXQgY3JlYXRlTm90ZUJveEh0bWwoKTtcbiAgYXdhaXQgY3JlYXRlQ2hhdEdwdEJveEh0bWwoKTtcbiAgYXdhaXQgbm90ZUhpZ2hsaWdodFByb2dyZXNzKCk7XG4gIG5vdGVIaWdobGlnaHRPYnNlcnZlcigpO1xuICBoaWdobGlnaHRTaG9ydGN1dCgpO1xufVxuXG5jaHJvbWUucnVudGltZS5vbk1lc3NhZ2UuYWRkTGlzdGVuZXIoZnVuY3Rpb24gKHJlcXVlc3QsIHNlbmRlciwgc2VuZFJlc3BvbnNlKSB7XG4gIGlmIChyZXF1ZXN0LnR5cGUgPT09IFwiaGlnaGxpZ2h0XCIpIHtcbiAgICBoaWdobGlnaHRTZWxlY3Rpb25UZXh0KCk7XG4gICAgc2VuZFJlc3BvbnNlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbiAgaWYgKHJlcXVlc3QudHlwZSA9PT0gXCJub3RlXCIpIHtcbiAgICBzaG93Tm90ZShyZXF1ZXN0LmRhdGEpO1xuICAgIHNlbmRSZXNwb25zZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG4gIGlmIChyZXF1ZXN0LnR5cGUgPT09IFwiY2hhdC1ncHRcIikge1xuICAgIHNob3dCb3gocmVxdWVzdC5kYXRhLCByZXF1ZXN0LnR5cGVJZCk7XG4gICAgc2VuZFJlc3BvbnNlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbn0pO1xuIl0sIm5hbWVzIjpbImdldFN0b3JhZ2UiLCJrZXkiLCJQcm9taXNlIiwicmVzb2x2ZSIsInN0b3JhZ2VLZXkiLCJwcm9jZXNzIiwiZW52IiwiVlVFX0FQUF9TVE9SQUdFIiwiY2hyb21lIiwic3RvcmFnZSIsImxvY2FsIiwiZ2V0IiwicmVzdWx0IiwicmVzcG9uc2UiLCJzYXZlTm90ZURhdGEiLCJ2YWx1ZSIsIm5vdGVEYXRhIiwic2V0RGF0YSIsInNldCIsImRlbGV0ZU5vdGVEYXRhIiwiY2hhdEdwdEJveCIsInNlbGVjdGlvblRleHQiLCJ0eXBlSWQiLCJhY2Nlc3NUb2tlbiIsImNvbnZlcnNhdGlvbklkIiwicGFyZW50TWVzc2FnZUlkIiwiY29ubmVjdFRvQmFja2dyb3VuZCIsInNob3ciLCJoaWRlRXJyb3IiLCJzaG93TG9hZGVyIiwiaGlkZU5vdGljZSIsImhpZGVUcnlBZ2FpbkJ0biIsImhpZGVDb250ZW50IiwicG9ydCIsInJ1bnRpbWUiLCJjb25uZWN0IiwibmFtZSIsIm9uTWVzc2FnZSIsImFkZExpc3RlbmVyIiwibXNnIiwidHlwZSIsImRhdGEiLCJoaWRlTG9hZGVyIiwic2hvd05vdGljZSIsInNob3dUcnlBZ2FpbkJ0biIsImRpc2Nvbm5lY3QiLCJnZXRDb252ZXJzYXRpb24iLCJlcnJvciIsImNvbnNvbGUiLCJsb2ciLCJzaG93RXJyb3IiLCJkb25lIiwidGV4dCIsInNob3dDb250ZW50IiwiY29udGVudEVsIiwidGV4dENvbnRlbnQiLCJpZCIsInBvc3RNZXNzYWdlIiwibWVzc2FnZSIsInNob3dCb3giLCJkYXRhVHlwZUlkIiwic2V0Q2hhdEdwdEJveEV2ZW50cyIsImNsb3NlRWwiLCJhZGRFdmVudExpc3RlbmVyIiwiaGlkZSIsInRyeUFnYWluQnRuIiwiY2xhc3NOYW1lIiwiaGlkZUNsYXNzIiwiY3JlYXRlQ2hhdEdwdEJveEh0bWwiLCJodG1sIiwiZ2V0Q2hhdEdwdEJveEh0bWwiLCJtYWluIiwiZG9jdW1lbnQiLCJjcmVhdGVFbGVtZW50Iiwiam9pbiIsImlubmVySFRNTCIsInRvU3RyaW5nIiwiYm9keSIsImFwcGVuZENoaWxkIiwic2V0Q2hhdEdwdEJveEVsZW1lbnQiLCJzZXRDaGF0R3B0Qm94Rm4iLCJmZXRjaCIsImdldFVSTCIsIm1ldGhvZCIsInRoZW4iLCJjYXRjaCIsImUiLCJxdWVyeVNlbGVjdG9yIiwiZXJyb3JFbCIsIm5vdGljZSIsImxvYWRlciIsImNsYXNzTGlzdCIsInJlbW92ZSIsImFkZCIsImhpZ2hsaWdodENsYXNzIiwiaGlnaGxpZ2h0U2VsZWN0aW9uVGV4dCIsInNlbGVjdGlvbiIsIndpbmRvdyIsImdldFNlbGVjdGlvbiIsInNlbGVjdGVkVGV4dCIsInVuSGlnaGxpZ2h0IiwicmFuZ2UiLCJnZXRSYW5nZUF0IiwickIiLCJnZXRCb3VuZGluZ0NsaWVudFJlY3QiLCJoaWdobGlnaHRzIiwicXVlcnlTZWxlY3RvckFsbCIsImkiLCJsZW5ndGgiLCJoQiIsInRvcCIsImxlZnQiLCJyaWdodCIsImJvdHRvbSIsImNoaWxkIiwiZm9yRWFjaCIsIml0ZW0iLCJzcGFuRWxlbWVudCIsImNsb25lZFJhbmdlIiwiY2xvbmVDb250ZW50cyIsImRlbGV0ZUNvbnRlbnRzIiwiaW5zZXJ0Tm9kZSIsImhpZ2hsaWdodFNob3J0Y3V0IiwiZXZ0IiwiYm94SHRtbCIsInJlZnJlc2hIaWdobGlnaHROb3RlcyIsInNldEJveEh0bWxFdmVudHMiLCJzYXZlRWwiLCJ0aXRsZSIsInRpdGxlRWwiLCJ0cmltIiwiaW5wdXQiLCJpbnB1dEVsIiwiYWxlcnQiLCJ0b0xvd2VyQ2FzZSIsImhpZGVJbnB1dCIsImhpZGVEZWxldGVCdG4iLCJzZXRNZXNzYWdlIiwic2hvd01lc3NhZ2UiLCJoaWRlU2F2ZUJ0biIsInNldFRpbWVvdXQiLCJlZGl0RWwiLCJoaWRlRWRpdEJ0biIsInNob3dJbnB1dCIsInNob3dTYXZlQnRuIiwiZGVsZXRlRWwiLCJ3aWR0aCIsImNyZWF0ZU5vdGVCb3hIdG1sIiwiZ2V0Qm94SHRtbCIsInNldEJveEh0bWxFbGVtZW50Iiwic2V0U2hvd0JveEh0bWxGbiIsImhlaWdodCIsIm9mZnNldEhlaWdodCIsIm1lc3NhZ2VFbCIsInNldEJveEh0bWxQb3NpdGlvbiIsInN0eWxlIiwic2V0QXR0cmlidXRlIiwiaGVhZGVyUmVmcmVzaCIsImNvbnRhaW5zIiwiZm9jdXMiLCJzZXRUaXRsZSIsInNldENvbnRlbnQiLCJoaWRlTWVzc2FnZSIsInNob3dFZGl0QnRuIiwic2hvd0RlbGV0ZUJ0biIsIm5vdGVQcm9ncmVzcyIsIm5vdGUiLCJub3RlSGlnaGxpZ2h0UHJvZ3Jlc3MiLCJub3RlcyIsImdldE5vdGVTdG9yYWdlIiwibm9kZVJlcGxhY2UiLCJlbGVtZW50Iiwibm90ZUtleSIsIk9iamVjdCIsImtleXMiLCJzZWFyY2hQYXR0ZXJuIiwiUmVnRXhwIiwibWF0Y2hQYXR0ZXJuIiwiZXhjbHVkZSIsIm5vZGUiLCJjaGlsZE5vZGVzIiwibm9kZVR5cGUiLCJOb2RlIiwiRUxFTUVOVF9OT0RFIiwiaW5jbHVkZXMiLCJub2RlTmFtZSIsInRlc3QiLCJURVhUX05PREUiLCJyZXBsYWNlUHJvZ3Jlc3MiLCJET0NVTUVOVF9OT0RFIiwicGFyZW50IiwicGFyZW50Tm9kZSIsInN0clRlbXAiLCJzdHJUZW1wRW5kIiwibWF0Y2giLCJmaWx0ZXIiLCJpbmRleCIsInNlbGYiLCJpbmRleE9mIiwiY29udGVudCIsInJlZ2V4IiwicmVwbGFjZVRlbXAiLCJyZXBsYWNlIiwiaGlnaGxpZ2h0IiwicmVwbGFjZW1lbnQiLCJyZXBsYWNlV2l0aCIsImhpZ2hsaWdodEV2ZW50IiwiY2xlYW5Ob3RlcyIsIm5vdGVLZXlzIiwiY2hpbGRFbGVtZW50IiwiY3JlYXRlUmFuZ2UiLCJzZWxlY3ROb2RlQ29udGVudHMiLCJyZW1vdmVBbGxSYW5nZXMiLCJhZGRSYW5nZSIsInNlbmRNZXNzYWdlIiwibGFzdEVycm9yIiwibm90ZUhpZ2hsaWdodE9ic2VydmVyIiwiY2hhbmdlZCIsInNldEludGVydmFsIiwib2JzZXJ2ZXIiLCJNdXRhdGlvbk9ic2VydmVyIiwib2JzZXJ2ZSIsImNoaWxkTGlzdCIsInN1YnRyZWUiLCJzaG93Tm90ZSIsImlzTG9uZ1RleHQiLCJyYW5nZUNvdW50IiwicmVjdCIsInBvc2l0aW9uIiwiZ2V0Qm94SHRtbFBvc2l0aW9uIiwiZ2V0Qm94SHRtbFN0eWxlIiwid2luZG93SGVpZ2h0IiwiaW5uZXJIZWlnaHQiLCJkb2N1bWVudFdpZHRoIiwiY2xpZW50V2lkdGgiLCJzY3JvbGxUb3AiLCJwYWdlWU9mZnNldCIsImRvY3VtZW50RWxlbWVudCIsInNjcm9sbExlZnQiLCJwYWdlWE9mZnNldCIsImNlbnRlciIsIm1hcmdpblRvcCIsIm1hcmdpbkJvdHRvbSIsIk1hdGgiLCJyb3VuZCIsInN0eWxlQXJyIiwicHVzaCIsIl90aWQiLCJyZWFkeVN0YXRlIiwiY2xlYXJJbnRlcnZhbCIsIl9pbml0IiwicmVxdWVzdCIsInNlbmRlciIsInNlbmRSZXNwb25zZSJdLCJzb3VyY2VSb290IjoiIn0=