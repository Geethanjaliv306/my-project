import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { 
  View, 
  Text,
  StyleSheet,
  FlatList,
  Image,
  Modal,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Animated
} from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { ASSESTS_URL, getDataForGallery } from '@/app/services/service';
import ShareButton from '../common/shareButton';

const { width, height } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_WIDTH = (width - 40) / 3 - 4;
const ITEM_HEIGHT = ITEM_WIDTH;
const INITIAL_LOAD_COUNT = 12;
const LOAD_MORE_COUNT = 9;

const ShimmerEffect = React.memo(({ style }) => {
  const animatedValue = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  return (
    <View style={[styles.shimmerContainer, style]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ translateX }],
            backgroundColor: 'rgba(255,255,255,0.1)',
          },
        ]}
      >
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.2)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
});

const ShimmerLoadingGrid = React.memo(({ title }) => {
  const shimmerItems = useMemo(() => Array(9).fill(0), []);
  
  return (
    <View style={styles.shimmerSection}>
      <ShimmerEffect style={styles.shimmerTitle} />
      <View style={styles.shimmerGrid}>
        {shimmerItems.map((_, index) => (
          <ShimmerEffect
            key={index}
            style={styles.shimmerGridItem}
          />
        ))}
      </View>
    </View>
  );
});

const OptimizedImage = React.memo(({ uri, style, onLoadEnd }:any) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <View style={[style, { backgroundColor: '#f0f0f0' }]}>
      {isLoading && (
        <ShimmerEffect style={StyleSheet.absoluteFill} />
      )}
      <Image 
        source={{ 
          uri,
          cache: Platform.OS === 'ios' ? 'reload' : 'force-cache',
          width: ITEM_WIDTH * 2,
          height: ITEM_HEIGHT * 2
        }}
        style={style}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => {
          setIsLoading(false);
          onLoadEnd && onLoadEnd();
        }}
        progressiveRenderingEnabled={true}
        resizeMode="cover"
        fadeDuration={300}
      />
    </View>
  );
});

const GridItem = React.memo(({ item, onPress, assetUrl }) => {
  const imageUri = `${assetUrl}/gallery/${item.image}`;
  
  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <OptimizedImage 
        uri={imageUri}
        style={styles.gridImage}
      />
    </TouchableOpacity>
  );
});

const GallerySection = React.memo(({ title, data, onPress }) => {
  const [displayedItems, setDisplayedItems] = useState(data.slice(0, INITIAL_LOAD_COUNT));
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(() => {
    if (loading || displayedItems.length >= data.length) return;
    
    setLoading(true);
    setTimeout(() => {
      const newItems = data.slice(
        displayedItems.length, 
        displayedItems.length + LOAD_MORE_COUNT
      );
      setDisplayedItems(prev => [...prev, ...newItems]);
      setLoading(false);
    }, 100);
  }, [displayedItems, data, loading]);

  const renderItem = useCallback(({ item }) => (
    <GridItem 
      item={item}
      onPress={() => onPress(title)}
      assetUrl={ASSESTS_URL}
    />
  ), [title, onPress]);

  return (
    <View style={styles.gallerySection}>
      <Text style={styles.galleryTitle}>{title}</Text>
      <FlatList
        data={displayedItems}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={COLUMN_COUNT}
        columnWrapperStyle={styles.gridRow}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        removeClippedSubviews={true}
        maxToRenderPerBatch={6}
        windowSize={5}
        initialNumToRender={6}
        ListFooterComponent={loading ? <ActivityIndicator color="#8542D8" /> : null}
      />
    </View>
  );
});
const FullScreenImage = React.memo(({ uri }) => {
  const [isLoading, setIsLoading] = useState(true);
  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true
    }).start();
  }, [uri]);

  return (
    <View style={styles.imageWrapper}>
      <Animated.Image
        source={{ 
          uri,
          cache: Platform.OS === 'ios' ? 'reload' : 'force-cache'
        }}
        style={[
          styles.fullScreenImage,
          { opacity: fadeAnim }
        ]}
        onLoadStart={() => setIsLoading(true)}
        onLoad={() => {
          setIsLoading(false);
        }}
        resizeMode="contain"
      />
       {isLoading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator color="#8542D8" size="large" />
        </View>
      )}
    </View>
  );
});

const Gallery = ({ contentRef }:any) => {
    const [galleryData, setGalleryData] = useState(null);
    const [selectedSection, setSelectedSection] = useState(null);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const fadeAnim = useMemo(() => new Animated.Value(1), []);
  
    const fetchData = useCallback(async (isPullRefresh = false) => {
      try {
        if (isPullRefresh) setRefreshing(true);
        else setLoading(true);
  
        const result = await getDataForGallery();
        setGalleryData(result);
        
        if (isPullRefresh) setRefreshing(false);
        else setLoading(false);
      } catch (error) {
        console.error("Error fetching data: ", error);
        
        if (isPullRefresh) setRefreshing(false);
        else setLoading(false);
      }
    }, []);
  
    useEffect(() => {
      fetchData();
    }, [fetchData]);
  
    const onRefresh = useCallback(() => {
      fetchData(true);
    }, [fetchData]);
  
    const openFullScreen = useCallback((section) => {
      setSelectedSection(section);
      setCurrentImageIndex(0);
      setIsFullScreen(true);
    }, []);
  
    const closeFullScreen = useCallback(() => {
      setIsFullScreen(false);
      setSelectedSection(null);
      setCurrentImageIndex(0);
    }, []);

    const navigateImage = useCallback((direction) => {
      if (!selectedSection || !galleryData) return;
      
      const maxIndex = galleryData[selectedSection].length - 1;
      
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true
        })
      ]).start();

      setCurrentImageIndex(prevIndex => {
        if (direction === 'next') {
          return prevIndex >= maxIndex ? 0 : prevIndex + 1;
        } else {
          return prevIndex <= 0 ? maxIndex : prevIndex - 1;
        }
      });
    }, [selectedSection, galleryData, fadeAnim]);

    const renderFullScreenModal = () => {
      if (!selectedSection || !galleryData) return null;
      
      const currentImage = galleryData[selectedSection][currentImageIndex];
      if (!currentImage) return null;

      return (
        <Modal
          visible={isFullScreen}
          transparent={true}
          onRequestClose={closeFullScreen}
          animationType="fade"
        >
          <View style={styles.modalContainer}  ref={contentRef}>
            <View style={styles.modalContent}>
              <View style={styles.imageContainer}>
              <View style={styles.modalHeader}>
                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={closeFullScreen}
                >
                  <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.modalHeaderTitle}>{selectedSection}</Text>
                <ShareButton viewRef={contentRef} />
              </View>
                <TouchableOpacity 
                  style={[styles.navButton, styles.leftNavButton]}
                  onPress={() => navigateImage('prev')}
                >
                  <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>

                <FullScreenImage
                  uri={`${ASSESTS_URL}/gallery/${currentImage.image}`}
                />

                <TouchableOpacity 
                  style={[styles.navButton, styles.rightNavButton]}
                  onPress={() => navigateImage('next')}
                >
                  <Ionicons name="chevron-forward" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.imageCounter}>
                <Text style={styles.counterText}>
                  {currentImageIndex + 1} / {galleryData[selectedSection].length}
                </Text>
              </View>
              </View>


            </View>
          </View>
        </Modal>
      );
    };

  
    if (loading && !refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ShimmerLoadingGrid />
          <ShimmerLoadingGrid />
        </View>
      );
    }
  
    return (
      <View style={styles.container} ref={contentRef}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Gallery</Text>
          <View style={styles.shareButtonContainer}>
            <ShareButton viewRef={contentRef} />
          </View>
        </View>
  
        <FlatList
          data={Object.entries(galleryData || {})}
          renderItem={({ item: [title, images] }) => (
            <GallerySection
              title={title}
              data={images}
              onPress={openFullScreen}
            />
          )}
          keyExtractor={([title]) => title}
          removeClippedSubviews={true}
          maxToRenderPerBatch={2}
          windowSize={3}
          initialNumToRender={2}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#8542D8']}
              tintColor="#8542D8"
            />
          }
        />
  
        {renderFullScreenModal()}
      </View>
    );
  };
  

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#8542D8',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent:'center',
    position:'relative'
  },
  headerText: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'SairaSemiBold',
    textAlign:'center'
  },
  shareButtonContainer:{
    position:'absolute',
    right:16,
    top:16
  },
  gallerySection: {
    padding: 16,
    marginBottom: 16,
  },
  galleryTitle: {
    fontSize: 16,
    marginBottom: 12,
    fontFamily: 'SairaSemiBold',
    color: '#444',
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  gridImage: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  fullScreenShimmer: {
    width: width,
    height: height / 2,
    marginVertical: 10,
  },
  shimmerSection: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  shimmerContainer: {
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  shimmerTitle: {
    height: 20,
    width: 150,
    borderRadius: 4,
    marginBottom: 12,
  },
  shimmerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  shimmerGridItem: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    marginBottom: 8,
    borderRadius: 12,
  },
  modalContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalHeaderTitle: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'SairaSemiBold',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    padding: 8,
    width: 40,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageWrapper: {
    width: width,
    height: height * 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  loadingImage: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButton: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    padding: 12,
    zIndex: 10,
    top: '75%',
    transform: [{ translateY: -20 }]
  },
  leftNavButton: {
    left: 16,
  },
  rightNavButton: {
    right: 16,
  },
  imageCounter: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  counterText: {
    color: 'white',
    fontFamily: 'SairaSemiBold',
    fontSize: 14,
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)'
  }
});

export default React.memo(Gallery);