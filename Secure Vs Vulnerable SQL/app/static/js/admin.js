document.addEventListener("DOMContentLoaded", function () {

    let currentDeleteForm = null;

    const deleteForms = document.querySelectorAll(".delete-form, .delete-comment-form");

    const deleteModal = document.getElementById("deleteModal");
    const cancelDelete = document.getElementById("cancelDelete");
    const confirmDelete = document.getElementById("confirmDelete");

    const deleteModalTitle = document.getElementById("deleteModalTitle");
    const deleteModalText = document.getElementById("deleteModalText");

    if (deleteForms.length && deleteModal && cancelDelete && confirmDelete) {

        deleteForms.forEach(function (form) {

            form.addEventListener("submit", function (e) {

                e.preventDefault();

                currentDeleteForm = form;

                if (deleteModalTitle) {
                    deleteModalTitle.textContent = form.dataset.deleteTitle || "Delete Item";
                }

                if (deleteModalText) {
                    deleteModalText.textContent = form.dataset.deleteText || "Are you sure you want to delete this item?";
                }

                deleteModal.classList.add("active");

            });

        });

        cancelDelete.addEventListener("click", function () {

            deleteModal.classList.remove("active");

            currentDeleteForm = null;

        });

        confirmDelete.addEventListener("click", function () {

            if (currentDeleteForm) {
                currentDeleteForm.submit();
            }

        });

        deleteModal.addEventListener("click", function (e) {

            if (e.target === deleteModal) {

                deleteModal.classList.remove("active");

                currentDeleteForm = null;

            }

        });

    }

    const alertCloseButtons = document.querySelectorAll(".close-admin-alert");

    alertCloseButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const alertBox = button.closest(".admin-alert");

            if (alertBox) {
                alertBox.remove();
            }

        });

    });

    const settingsTabLabels = document.querySelectorAll(".settings-tab-nav label");
    const settingsPanels = document.querySelectorAll(".settings-panel");

    if (settingsTabLabels.length && settingsPanels.length) {

        function activateSettingsTab(tabId) {

            settingsTabLabels.forEach(function (label) {
                label.classList.remove("active");
            });

            settingsPanels.forEach(function (panel) {
                panel.classList.remove("active");
            });

            const activeLabel = document.querySelector('.settings-tab-nav label[for="' + tabId + '"]');
            const activePanel = document.querySelector(".panel-" + tabId.replace("tab-", ""));

            if (activeLabel) {
                activeLabel.classList.add("active");
            }

            if (activePanel) {
                activePanel.classList.add("active");
            }

        }

        settingsTabLabels.forEach(function (label) {

            label.addEventListener("click", function () {

                const tabId = label.getAttribute("for");

                if (tabId) {
                    activateSettingsTab(tabId);
                }

            });

        });

        const checkedTab = document.querySelector('.settings-tabs input[type="radio"]:checked');

        if (checkedTab) {
            activateSettingsTab(checkedTab.id);
        } else {
            activateSettingsTab("tab-general");
        }

    }

});

const gatewayToggles = document.querySelectorAll(".gateway-toggle");

gatewayToggles.forEach(function (toggle) {

    const targetId = toggle.dataset.target;

    if (!targetId) {
        return;
    }

    const settingsBox = document.getElementById(targetId);

    if (!settingsBox) {
        return;
    }

    function openGatewaySettings() {
        settingsBox.classList.add("active");

        settingsBox.style.maxHeight = settingsBox.scrollHeight + "px";
        settingsBox.style.opacity = "1";
    }

    function closeGatewaySettings() {
        settingsBox.style.maxHeight = settingsBox.scrollHeight + "px";

        requestAnimationFrame(function () {
            settingsBox.style.maxHeight = "0";
            settingsBox.style.opacity = "0";
        });

        settingsBox.addEventListener("transitionend", function handler() {
            settingsBox.classList.remove("active");
            settingsBox.removeEventListener("transitionend", handler);
        });
    }

    function updateGatewayState() {
        if (toggle.checked) {
            openGatewaySettings();
        } else {
            closeGatewaySettings();
        }
    }

    toggle.addEventListener("change", updateGatewayState);

    if (toggle.checked) {
        settingsBox.classList.add("active");
        settingsBox.style.maxHeight = settingsBox.scrollHeight + "px";
        settingsBox.style.opacity = "1";
    } else {
        settingsBox.style.maxHeight = "0";
        settingsBox.style.opacity = "0";
    }

});