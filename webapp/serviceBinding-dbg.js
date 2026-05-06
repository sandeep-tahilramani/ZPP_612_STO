function initModel() {
	var sUrl = "/sap/opu/odata/sap/ZMM_R612_MTS_STOCK_TRANSFER_SRV/";
	var oModel = new sap.ui.model.odata.ODataModel(sUrl, true);
	sap.ui.getCore().setModel(oModel);
}