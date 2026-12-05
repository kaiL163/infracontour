import MapView from "../component/Map";
import HeaderDrawer from "../component/HeaderDrawer/HeaderDrawer";
import Drawer from "../component/Drawer/Drawer";
import { useState, useEffect } from 'react';
import { searchObjects } from "../utils/api";

export const Home = () => {
  const [isDrawerActive, setIsDrawerActive] = useState(false);
  const [drawerType, setDrawerType] = useState("header");
  const [currentMarker, setCurentMarker] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [visibleLayers, setVisibleLayers] = useState({
    lines: true,
    mounds: true,
    oil: true,
    gaz: true,
    bridges: true
  });

  const handleToggleLayer = (layerKey, isVisible) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerKey]: isVisible
    }));
  };

  const handleSearch = async (query) => {
    setIsSearching(true);
    try {
      // Автоматически преобразуем первую букву в верхний регистр для кириллицы
      let processedQuery = query;
      if (query && query.length > 0) {
        // Для кириллических слов преобразуем первую букву в верхний регистр
        const firstChar = query.charAt(0);
        if (firstChar >= 'а' && firstChar <= 'я') {
          processedQuery = firstChar.toUpperCase() + query.slice(1);
        }
      }

      const data = await searchObjects({
        query: processedQuery,
        limit: 50,
        offset: 0
      });
      setSearchResults(data.results || []);
    } catch (error) {
      console.error('Ошибка при поиске:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultClick = (result) => {
    setCurentMarker(result);
    setSelectedMarker(result.id);
    setIsDrawerActive(true);
    setDrawerType('marker');
  };

  const handleSearchClear = () => {
    setSearchResults([]);
  };

  // Очищаем выделение маркера при закрытии информационного окна
  useEffect(() => {
    if (!isDrawerActive || drawerType !== 'marker') {
      setSelectedMarker(null);
    }
  }, [isDrawerActive, drawerType]);

  return (
    <>
      <HeaderDrawer
        toggleDrawerActive={(drawerStatus) => {
          setIsDrawerActive(drawerStatus);
          setDrawerType('header');
        }}
        isDrawerActive={isDrawerActive}
        drawerType={drawerType}
      />
      <Drawer
        isDrawerActive={isDrawerActive}
        drawerType={drawerType}
        visibleLayers={visibleLayers}
        onToggleLayer={handleToggleLayer}
        currentMarker={currentMarker}
        onSearch={handleSearch}
        searchResults={searchResults}
        onSearchResultClick={handleSearchResultClick}
        onSearchClear={handleSearchClear}
      />
      <MapView
        visibleLayers={visibleLayers}
        searchResults={searchResults}
        selectedMarker={selectedMarker}
        onMarkerClick={(item) => {
          setIsDrawerActive(true);
          setDrawerType('marker');
          setCurentMarker(item);
          setSelectedMarker(item.id);
        }}
      />
    </>
  )
}
