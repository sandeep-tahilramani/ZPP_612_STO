sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/export/Spreadsheet",
	"sap/ui/export/library",
	"sap/m/MessageBox"
], function (Controller, JSONModel, Spreadsheet, exportLibrary, MessageBox) {
	"use strict";

	return Controller.extend("com.ZPP_612_STO_TRANS_QI.controller.Home", {
		onInit: function ()
		{
			var selModel = this.getOwnerComponent().getModel();
		},

		onAfterRendering: function ()
		{
			var oSmartFilterBar = this.getView().byId("smartFilterBar");
			oSmartFilterBar._sMandatoryErrorMessage = "Please Enter Material and Plant";

		},
		onUpdateFinishedEquip: function (oEvent) 
		{
			sap.ui.core.BusyIndicator.hide();
			var oTable = this.getView().byId("mainTable");
			var oBinding = oTable.getBinding("items");
			var count = oBinding.getLength();
		},
		getFilterArray: function ()
		{
			var aFilters = [];
			var oSmartFilterBar = this.getView().byId("smartFilterBar");
			var plant = oSmartFilterBar.getControlByKey("WERKS");
			var material = oSmartFilterBar.getControlByKey("MATNR");
			var plantTokens = plant.getTokens();
			$.each(plantTokens, function (idx, token) {
				var searchPlantToken = token.getText();
				if (searchPlantToken.indexOf("=") != -1) {
					searchPlantToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("WERKS", "EQ", searchPlantToken));
			});

			if (plant.getValue()) {
				aFilters.push(new sap.ui.model.Filter("WERKS", "EQ", plant.getValue()));
			}
			
			var matTokens = material.getTokens();
			$.each(matTokens, function (idx, token) {
				var searchMatToken = token.getText();
				if (searchMatToken.indexOf("=") != -1) {
					searchMatToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("MATNR", "EQ", searchMatToken));
			});

			if (material.getValue()) {
				aFilters.push(new sap.ui.model.Filter("MATNR", "EQ", material.getValue()));
			}

			return aFilters;
		},
		executeModel1: function () 
		{
			var oView = this.getView();
			var oTable = oView.byId("mainTable");
			var selModel = this.getOwnerComponent().getModel();
			var oDataModel = this.getView().byId("mainTable").getModel();
			var oItems = oTable.getItems();
			this.getView().byId("idbtnPost").setEnabled(true);
			for (var i = 0; i < oItems.length; i++) 
			{
				var oItemdata = oItems[i].getBindingContext().getObject();
			/*BOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/
				oItems[i].getAggregation('cells')[10].setEnabled(true);
				oItems[i].getAggregation('cells')[10].setValue("0.000");
				oItems[i].getAggregation('cells')[11].setEnabled(true);
				oItems[i].getAggregation('cells')[11].setValue("0.000");
				oItems[i].getAggregation('cells')[12].setEnabled(true);
				oItems[i].getAggregation('cells')[12].setValue("0000");
			/*EOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/	
				oItems[i].setHighlight("None");

				/*var oPath = oTable.getItems()[i].getBindingContext().sPath;
				oDataModel.setProperty(oPath + '/MOVE_RES', "0.000");*/

				oItems[i].getAggregation('cells')[13].setText("");
				oItems[i].getAggregation('cells')[14].setText("");
			}
			this.getView().byId("table").rebindTable();
			oDataModel.refresh(true);
			this.getView().byId("mainTable").removeSelections(true);
		},
		onFilter: function (oEvent) 
		{
			this.executeModel1();
		},
		onUpdate: function ()
		{
			this.oModel = this.getOwnerComponent().getModel();
			var oUserDetArray = [];
			var oTable = this.getView().byId("mainTable");
			var oItems = oTable.getSelectedItems();
			if (oItems.length == 0)
			{
				sap.m.MessageBox.error("Select the Row ");
			}
			else
			{
				for (var i = 0; i < oItems.length; i++) 
				{
					if (oItems[i].getBindingContext() !== undefined) 
					{
						var oItemdata = oItems[i].getBindingContext().getObject();
						oUserDetArray.push({
							MATNR: oItemdata.MATNR,
							WERKS: oItemdata.WERKS,
							CHARG: oItemdata.CHARG,
							LGORT: oItemdata.LGORT,
							CINSM: oItemdata.CINSM,
							CLABS: oItemdata.CLABS,
							CSPEM: oItemdata.CSPEM,
							MOVE_RES: oItemdata.MOVE_RES
						});
					}
				}
				//Set deferred groups and create Function Imports
				let e = this.oModel.getDeferredGroups();
				if (!e.find(function (e) {
						return e === "batchFunctionImport"
					}))

					e.push("batchFunctionImport");
				this.oModel.setDeferredGroups(e);

				for (i = 0; i < oUserDetArray.length; i++)
				{
					this.oModel.callFunction("/POSTGM", {
						method: "POST",
						urlParameters: {
							MATNR: oUserDetArray[i].MATNR,
							WERKS: oUserDetArray[i].WERKS,
							CHARG: oUserDetArray[i].CHARG,
							LGORT: oUserDetArray[i].LGORT,
							CINSM: oUserDetArray[i].CINSM,
							CLABS: oUserDetArray[i].CLABS,
							CSPEM: oUserDetArray[i].CSPEM,
							MOVE_RES: oUserDetArray[i].MOVE_RES
						},
						batchGroupId: "batchFunctionImport",
						changeSetId: i,
					});
				}
				sap.ui.core.BusyIndicator.show();
				//Submitting the function import batch call
				this.oModel.submitChanges({
					batchGroupId: "batchFunctionImport", //Same as the batch group id used previously
					success: function (oData) {
						sap.ui.core.BusyIndicator.hide();
						this.getView().byId("idbtnPost").setEnabled(false);
						var oTable = this.getView().byId("mainTable");
						this.oModel1 = oTable.getModel();
						var oItems1 = oTable.getItems();
						for (var i = 0; i < oItems1.length; i++)
						{
							/*BOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/
							oItems1[i].getAggregation('cells')[10].setEnabled(false);
							oItems1[i].getAggregation('cells')[11].setEnabled(false);
							oItems1[i].getAggregation('cells')[12].setEnabled(false);
							/*EOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/

						}
						for (var i = 0; i < oData.__batchResponses.length; i++)
						{

							var oItems = oTable.getSelectedItems();
							for (var j = 0; j < oItems.length; j++) {
								var oItemdata = oItems[j].getBindingContext().getObject();
								if (oData.__batchResponses[i].__changeResponses[0].data.results[0].CHARG == oItemdata.CHARG)
								{
									var oPath = oItems[j].getBindingContext().sPath;
									this.oModel.setProperty(oPath + '/RESP_CAT', oData.__batchResponses[i].__changeResponses[0].data.results[0].RESP_CAT);
									/*BOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/
									oItems[j].getAggregation('cells')[13].setProperty("text", oData.__batchResponses[i].__changeResponses[0].data.results[0].MBLNR_UR);
									oItems[j].getAggregation('cells')[14].setProperty("text", oData.__batchResponses[i].__changeResponses[0].data.results[0].ERROR_MSG);
									/*EOC: LCSAP-558:LTIVGHODEKAR: 17/9/2024  change index of custom fields*/
								}

							}

						}

					}.bind(this),
					error: function (oError) {
						sap.ui.core.BusyIndicator.hide();
						MessageToast.show("Error");
					}
				});

			}

		},
		//Value help for Reason
		handleVHReason: function (evt)
		{
			this.selectedValueHelp = evt.getSource();
			this.oPath = evt.getSource().getBindingContext().sPath;
			var view = this.oView;
			var that = this;
			// create value help dialog
			if (!this._valueHelpDialogsales) {
				this._valueHelpDialogsales = sap.ui.xmlfragment(
					"com.ZPP_612_STO_TRANS_QI.fragment.VHReason", this);
				this.getView().addDependent(this._valueHelpDialogsales);
			}
			that._valueHelpDialogsales.open();

		},

		//search functionality for Reason

		_handleVHReason: function (evt) {

			var sValue = evt.getParameter("value");
			var oFilter = new sap.ui.model.Filter("GRUND",
				sap.ui.model.FilterOperator.Contains, sValue);
			evt.getSource().getBinding("items").filter([oFilter]);
		},

		//Close help 
		_handleVHCloseReason: function (evt)
		{
			var oSelectedItem = evt.getParameter("selectedItem");
			if (oSelectedItem)
			{
				this.selectedValueHelp.setValue(oSelectedItem.getTitle());
				var productInput = this.getView().byId("idreason");
				productInput.setValue(oSelectedItem.getTitle());
				var oDataModel = this.getView().byId("mainTable").getModel();
				oDataModel.setProperty(this.oPath + '/MOVE_RES', oSelectedItem.getTitle());
			}
			evt.getSource().getBinding("items").filter([]);

		},
		onLiveChange1: function (oEvent)
		{
			var oDataModel = this.getView().byId("mainTable").getModel();
			var oValue = oEvent.getSource().getValue();
			var oPath = oEvent.getSource().getBindingContext().sPath;
			oDataModel.setProperty(oPath + '/CLABS', oValue);
		},
		onLiveChange2: function (oEvent)
		{
			var oDataModel = this.getView().byId("mainTable").getModel();
			var oValue = oEvent.getSource().getValue();
			var oPath = oEvent.getSource().getBindingContext().sPath;
			oDataModel.setProperty(oPath + '/CSPEM', oValue);
		},
		formatRowHighlight: function (ERROR_MSG) 
		{
			// Your logic for rowHighlight goes here
			if (ERROR_MSG !== "") 
			{
				return "Error";
			} 
			else 
			{
				return "Success";
			}

		}

	});
});