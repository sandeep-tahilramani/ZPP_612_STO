/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/ZPP_612_STO_TRANS_QI/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});