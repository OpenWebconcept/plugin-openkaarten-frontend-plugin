import { BlockControls, InspectorControls } from "@wordpress/block-editor";
import { SelectControl, __experimentalInputControl as InputControl, Notice, PanelBody, RangeControl, ToggleControl } from "@wordpress/components";
import { useMemo, useState, useEffect } from "@wordpress/element";
import { __ } from "@wordpress/i18n";

export default function Edit({ attributes, setAttributes }) {
    const [errorMessage, setErrorMessage] =  useState(null);
    const [isTypingUrl, setIsTypingUrl] = useState(false);
    const [datasets, setDatasets] = useState(null);
    const [selectedDatasets, setSelectedDatasets] = useState(attributes.selected_datasets);
    const isValidURL = useMemo(() => {
        try {
            const url = new URL(attributes.rest_uri);
            return url.protocol === "http:" || url.protocol === "https:" ? true : setErrorMessage(__('Invalid URL', 'openkaarten-frontend-plugin'))
        } catch (error) {
            setErrorMessage(__('Invalid URL', 'openkaarten-frontend-plugin'))
            return false;
        }
    }, [attributes.rest_uri]);

    useEffect(() => {
        if (isValidURL) {
            setErrorMessage(null)
            const { username, password, url } = stripCredentialsFromUrl(attributes.rest_uri);

            fetch('/wp-json/openkaarten-frontend-plugin/v1/proxy-datasets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: `${url}wp-json/owc/openkaarten/v1/datasets?_locale=default`,
                    username,
                    password,
                }),
            })
                .then(response => {
                    if (!response.ok) {
                        // Try to read the JSON error information.
                        return response.json()
                        .then(errData => {
                            console.error('Server error response:', errData);
                            setErrorMessage(__(`Fetching datasets failed: ${errData.debug_info || 'Unknown error'}`, 'openkaarten-frontend-plugin'));
                            throw new Error(errData.message || `HTTP ${response.status}`);
                        })
                        .catch(() => {
                            // Fallback if JSON is not available.
                            throw new Error(`Error status: ${response.status}`);
                        });
                    }
                    return response.json();
                })
                .then(data => {
                    // Check if data is a string and might need additional parsing.
                    if (typeof data === "string") {
                        try {
                            data = JSON.parse(data);  // Parse again if it's a JSON string.
                        } catch (error) {
                            setErrorMessage(__(`Error parsing nested JSON`, 'openkaarten-frontend-plugin'));
                            console.error('Error parsing nested JSON:', error);
                            setDatasets([]);
                            return;
                        }
                    }

                    if (data && data.type === "DatasetCollection" && Array.isArray(data.datasets)) {
                        setErrorMessage(null);
                        setDatasets(data.datasets);
                    } else {
                        setErrorMessage(__("Unexpected response format or 'datasets' is not an array.", 'openkaarten-frontend-plugin'));
                        console.error("Unexpected response format or 'datasets' is not an array.");
                        setDatasets([]);  // Fallback to empty array if structure is unexpected.
                    }
                })
                .catch(error => {
                    setErrorMessage(__('Fetching datasets failed', 'openkaarten-frontend-plugin'));
                    console.error('Fetching datasets failed:', error.message);
                    setDatasets([]);
                });
        }
    }, [attributes.rest_uri, isValidURL]);

    const options = useMemo(() => {
        if (!datasets) {
            return [];
        }

        const options = datasets.map((item) => ({
            value: item.id.toString(),
            label: item.title ? item.title : "Untitled",
        }));

        options.unshift({
            value: "",
            label: datasets?.length > 0 ? __('Select the datalayers you want to display on the map', 'openkaarten-frontend-plugin') : __('No datalayers found', 'openkaarten-frontend-plugin'),
            disabled: true,
        });
        return options;
    }, [datasets]);

    // Labels of the currently selected datalayers, derived per block instance.
    const selectedLabels = useMemo(() => {
        return options
            .filter((item) => selectedDatasets.includes(item.value))
            .map((item) => item.label);
    }, [selectedDatasets, options]);

    const handleDatasetsChange = (newSelectedDatasets) => {
        const newDatasets = newSelectedDatasets.target.value
            ? selectedDatasets.includes(newSelectedDatasets.target.value)
                ? selectedDatasets.filter((dataset) => dataset !== newSelectedDatasets.target.value)
                : [...selectedDatasets, newSelectedDatasets.target.value]
            : [];

        setSelectedDatasets(newDatasets);
        setAttributes({ selected_datasets: newDatasets });
    };

    return (
        <>
            <BlockControls />
            <InspectorControls>
                <PanelBody title={__('Filter settings', 'openkaarten-frontend-plugin')}>
                    <ToggleControl
                        label={__('Show filters open by default', 'openkaarten-frontend-plugin')}
                        help={attributes.filters_open
                            ? __('Filters are open when the map loads.', 'openkaarten-frontend-plugin')
                            : __('Filters are closed when the map loads.', 'openkaarten-frontend-plugin')}
                        checked={attributes.filters_open}
                        onChange={(filters_open) => setAttributes({ filters_open })}
                    />
                </PanelBody>
                <PanelBody title={__('Area settings', 'openkaarten-frontend-plugin')}>
                    <RangeControl
                        label={__('Fill opacity (%)', 'openkaarten-frontend-plugin')}
                        help={__('Opacity of the fill color of areas on the map.', 'openkaarten-frontend-plugin')}
                        value={attributes.fill_opacity}
                        onChange={(fill_opacity) => setAttributes({ fill_opacity })}
                        min={0}
                        max={100}
                        step={5}
                    />
                </PanelBody>
            </InspectorControls>
            <div className="owc-openkaarten-streetmap">
                <InputControl
                    label={__('URL to rest-endpoint or Domain URL', 'openkaarten-frontend-plugin')}
                    value={attributes.rest_uri}
                    onChange={(rest_uri) => {
                        setIsTypingUrl(true);
                        setAttributes({ rest_uri });
                    }}
                    onBlur={() => {
                        setIsTypingUrl(false);
                    }}
                />
                {!!attributes.rest_uri && !isTypingUrl && errorMessage && (
                    <Notice status="error" isDismissible={false}>
                        <p>
                            {errorMessage}
                        </p>
                    </Notice>
                )}
                <div className="owc-openkaarten-streetmap__row">
                    <SelectControl
                        multiple
                        label={__('Select datalayers:', 'openkaarten-frontend-plugin')}
                        value={attributes.selected_datasets}
                        onClick={handleDatasetsChange}
                        options={options.length ? options : [{
                            value: "",
                            label: __('No datalayers found', 'openkaarten-frontend-plugin'),
                            disabled: true,
                        }]}
                    />
                    <div className="components-message-box">
                        <label className="css-1imalal">{__('Selected datalayers', 'openkaarten-frontend-plugin')}</label>
                        <p>
                            {selectedLabels.length > 0
                                ? selectedLabels.map((label, index) => (
                                    <span key={index}>
                                        {label}
                                        {index < selectedLabels.length - 1 && <br />}
                                    </span>
                                ))
                                : __('No datalayers selected', 'openkaarten-frontend-plugin')}
                        </p>
                    </div>
                </div>
                <InputControl
                    label={__('URL template for tile layer', 'openkaarten-frontend-plugin')}
                    value={attributes.tile_layer_uri}
                    onChange={(tile_layer_uri) => {
                        setAttributes({ tile_layer_uri });
                    }}
                />
            </div>
        </>
    );
}

/**
 * Strip username and password from the given URL and return sanitized URL.
 *
 * @param {string} url - The original URL with credentials.
 * @return {{ username: string, password: string, url: string }} - Returns username, password, and sanitized URL.
 */
function stripCredentialsFromUrl(url) {
    try {
        const parsedUrl = new URL(url);
        const username = parsedUrl.username || '';
        const password = parsedUrl.password || '';

        // Strip username and password
        parsedUrl.username = '';
        parsedUrl.password = '';

        return { username, password, url: parsedUrl.toString() };
    } catch (error) {
        console.error("Invalid URL provided:", error);
        return { username: '', password: '', url }; // Return empty credentials if the URL is invalid
    }
}
