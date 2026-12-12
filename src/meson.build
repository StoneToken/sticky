gnome = import('gnome')

sources = [
  'application.ts',
  'card.ts',
  'errors.ts',
  'main.ts',
  'notes.ts',
  'styleselector.ts',
  'session.ts',
  'store.ts',
  'themeselector.ts',
  'view.ts',
  'window.ts',
  'util.ts'
]

outputs = []
foreach source : sources
	outputs += source.replace('.ts', '.js')
endforeach

typescript = custom_target(
  'typescript-compile',
  build_by_default: true,
  input: files(sources),
  command: [
    package_manager, package_manager_args, 'run', 'build', '--out', meson.project_build_root() / '@OUTDIR@', '--cwd', meson.project_build_root(), '@INPUT@', '--src', meson.project_source_root()
  ],
  depends: package_manager_deps,
  output: outputs,
)

src_res = gnome.compile_resources(
  'com.vixalien.sticky.src',
  'com.vixalien.sticky.src.gresource.xml',
  dependencies: typescript,
  gresource_bundle: true,
  install: true,
  install_dir: pkgdatadir,
)

bin_conf = configuration_data()
bin_conf.set('GJS', gjs_console)
bin_conf.set('PACKAGE_VERSION', meson.project_version())
bin_conf.set('PACKAGE_NAME', meson.project_name())
bin_conf.set('prefix', get_option('prefix'))
bin_conf.set('libdir', join_paths(get_option('prefix'), get_option('libdir')))
bin_conf.set('datadir', join_paths(get_option('prefix'), get_option('datadir')))
bin_conf.set('resource_path', '/com/vixalien/sticky')

app_launcher = configure_file(
  input: 'com.vixalien.sticky.in',
  output: 'com.vixalien.sticky',
  configuration: bin_conf,
  install: true,
  install_dir: get_option('bindir'),
  install_mode: 'rwxr-xr-x'
)

run_target(
  'devel',
  command: [gjs_console, '-m', app_launcher],
  depends: [src_res, data_res, compile_local_schemas]
)

gjs = find_program(gjs_console)
test(
  'Session state helpers',
  gjs,
  args: ['-m', files('../tests/session.test.js')],
  env: ['STICKY_SESSION_MODULE=' + meson.current_build_dir() / 'session.js'],
  depends: typescript,
)

test(
  'Packaged resource imports',
  gjs,
  args: ['-m', files('../tests/resources.test.js')],
  env: [
    'STICKY_SRC_RESOURCE=' + meson.current_build_dir() / 'com.vixalien.sticky.src.gresource',
    'STICKY_DATA_RESOURCE=' + meson.project_build_root() / 'data/com.vixalien.sticky.data.gresource',
    'GSETTINGS_SCHEMA_DIR=' + meson.project_build_root() / 'data',
    'GSETTINGS_BACKEND=memory',
    'NO_AT_BRIDGE=1',
  ],
  depends: [src_res, data_res, compile_local_schemas],
)
